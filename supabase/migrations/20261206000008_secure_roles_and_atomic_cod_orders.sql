-- Role changes are limited to trusted database provisioning and the service role.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and session_user not in ('postgres', 'supabase_admin')
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Only trusted provisioning can change user roles.';
  end if;
  return new;
end;
$$;

-- Keep browser users from calling order writes directly; all order writes use the RPC.
revoke insert, update, delete on public.customers, public.orders, public.order_items from anon, authenticated;
alter table public.orders add column if not exists idempotency_key uuid;
create unique index if not exists orders_idempotency_key_uidx
  on public.orders(idempotency_key) where idempotency_key is not null;

create or replace function public.create_cod_order(
  p_idempotency_key uuid,
  p_user_id uuid,
  p_customer jsonb,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_gst_rate numeric(5,2);
  v_subtotal numeric(12,2);
  v_base numeric(12,2);
  v_gst numeric(12,2);
  v_result jsonb;
begin
  if p_idempotency_key is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception 'Invalid order request.';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_idempotency_key::text, 0));

  select jsonb_build_object(
    'orderId', o.order_number, 'createdAt', o.created_at,
    'customer', jsonb_build_object('name',o.customer_name,'mobile',o.customer_mobile,'email',o.customer_email,'address',o.delivery_address),
    'paymentMethod',o.payment_method,
    'items',coalesce((select jsonb_agg(jsonb_build_object('productId',oi.product_id,'sku',oi.product_sku,'name',oi.product_name,'slug',oi.product_slug,'image',oi.product_image,'unitPrice',oi.unit_price,'quantity',oi.quantity,'lineTotal',oi.line_total) order by oi.created_at, oi.id) from public.order_items oi where oi.order_id=o.id),'[]'::jsonb),
    'baseAmount',o.base_amount,'gstRatePercent',o.gst_rate_percent,'gstAmount',o.gst_amount,
    'finalPayableAmount',o.final_payable_amount,'status',o.status
  ) into v_result from public.orders o where o.idempotency_key=p_idempotency_key;
  if v_result is not null then return v_result; end if;

  -- Aggregate repeated product IDs so stock is checked and decremented once per product.
  if exists (select 1 from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer)
    where x."productId" is null or x.quantity is null or x.quantity < 1 or x.quantity > 99) then
    raise exception 'Invalid order items.';
  end if;

  perform 1 from public.inventory i
  join (select "productId" as product_id from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer) group by 1) requested
    on requested.product_id=i.product_id
  order by i.product_id for update of i;

  if exists (
    select 1 from (select "productId" product_id, sum(quantity)::integer quantity from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer) group by 1) r
    left join public.products p on p.id=r.product_id and p.is_active
    left join public.inventory i on i.product_id=r.product_id
    where p.id is null or i.product_id is null or i.stock_quantity < r.quantity
  ) then raise exception 'A product is unavailable or has insufficient stock.'; end if;

  select coalesce(sum(p.price * r.quantity),0)::numeric(12,2) into v_subtotal
  from (select "productId" product_id, sum(quantity)::integer quantity from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer) group by 1) r
  join public.products p on p.id=r.product_id and p.is_active;
  select coalesce(s.gst_rate_percent,18) into v_gst_rate from (values (1)) seed(n)
  left join public.store_settings s on s.id='default';
  v_base := round(v_subtotal / (1 + v_gst_rate / 100));
  v_gst := v_subtotal - v_base;

  insert into public.customers(user_id,full_name,mobile,email,default_address)
  values(p_user_id, p_customer->>'name', p_customer->>'mobile', p_customer->>'email', p_customer->>'address')
  on conflict(mobile) do update set
    user_id=coalesce(public.customers.user_id,excluded.user_id),
    full_name=excluded.full_name,email=excluded.email,default_address=excluded.default_address
  returning id into v_customer_id;

  v_order_number := 'KHD-' || to_char(now() at time zone 'UTC','YYYYMMDD') || '-' || upper(substr(replace(p_idempotency_key::text,'-',''),1,10));
  insert into public.orders(idempotency_key,order_number,user_id,customer_id,customer_name,customer_mobile,customer_email,delivery_address,payment_method,base_amount,gst_rate_percent,gst_amount,final_payable_amount,status)
  values(p_idempotency_key,v_order_number,p_user_id,v_customer_id,p_customer->>'name',p_customer->>'mobile',p_customer->>'email',p_customer->>'address','cod',v_base,v_gst_rate,v_gst,v_subtotal,'confirmed_cod')
  returning id into v_order_id;

  insert into public.order_items(order_id,product_id,product_sku,product_name,product_slug,product_image,unit_price,quantity,line_total)
  select v_order_id,p.id,p.sku,p.name,p.slug,p.image,p.price,r.quantity,p.price*r.quantity
  from (select "productId" product_id, sum(quantity)::integer quantity from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer) group by 1) r
  join public.products p on p.id=r.product_id;

  update public.inventory i set stock_quantity=i.stock_quantity-r.quantity
  from (select "productId" product_id, sum(quantity)::integer quantity from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer) group by 1) r
  where i.product_id=r.product_id;

  select jsonb_build_object(
    'orderId',o.order_number,'createdAt',o.created_at,
    'customer',jsonb_build_object('name',o.customer_name,'mobile',o.customer_mobile,'email',o.customer_email,'address',o.delivery_address),
    'paymentMethod',o.payment_method,
    'items',(select jsonb_agg(jsonb_build_object('productId',oi.product_id,'sku',oi.product_sku,'name',oi.product_name,'slug',oi.product_slug,'image',oi.product_image,'unitPrice',oi.unit_price,'quantity',oi.quantity,'lineTotal',oi.line_total) order by oi.created_at,oi.id) from public.order_items oi where oi.order_id=o.id),
    'baseAmount',o.base_amount,'gstRatePercent',o.gst_rate_percent,'gstAmount',o.gst_amount,'finalPayableAmount',o.final_payable_amount,'status',o.status
  ) into v_result from public.orders o where o.id=v_order_id;
  return v_result;
end;
$$;

revoke all on function public.create_cod_order(uuid,uuid,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.create_cod_order(uuid,uuid,jsonb,jsonb) to service_role;
