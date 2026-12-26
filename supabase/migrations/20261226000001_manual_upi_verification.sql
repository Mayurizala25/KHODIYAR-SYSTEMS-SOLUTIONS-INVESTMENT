alter table public.orders
  add column if not exists utr_reference text;

alter table public.orders
  drop constraint if exists orders_status_check;

alter table public.orders
  add constraint orders_status_check check (
    status in (
      'confirmed_cod',
      'payment_verification_pending',
      'paid_upi_qr',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    )
  );

create or replace function public.create_manual_upi_order(
  p_idempotency_key uuid,
  p_user_id uuid,
  p_customer jsonb,
  p_items jsonb,
  p_utr_reference text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order jsonb;
begin
  if p_utr_reference is null or p_utr_reference !~ '^[a-zA-Z0-9-]{6,32}$' then
    raise exception 'Invalid UTR or payment reference number.';
  end if;

  v_order := public.create_cod_order(
    p_idempotency_key,
    p_user_id,
    p_customer,
    p_items
  );

  update public.orders
  set payment_method = 'upi_qr',
      status = 'payment_verification_pending',
      utr_reference = p_utr_reference
  where idempotency_key = p_idempotency_key;

  if not found then
    raise exception 'Unable to save UPI order.';
  end if;

  return jsonb_set(
    jsonb_set(v_order, '{paymentMethod}', '"upi_qr"'::jsonb),
    '{status}',
    '"payment_verification_pending"'::jsonb
  ) || jsonb_build_object('utrReference', p_utr_reference);
end;
$$;

revoke all on function public.create_manual_upi_order(uuid,uuid,jsonb,jsonb,text)
  from public, anon, authenticated;
grant execute on function public.create_manual_upi_order(uuid,uuid,jsonb,jsonb,text)
  to service_role;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_stock_action text := 'none';
begin
  if p_new_status not in (
    'confirmed_cod',
    'payment_verification_pending',
    'paid_upi_qr',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ) then
    raise exception 'Invalid order status.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_order.status = p_new_status then
    return jsonb_build_object('order', to_jsonb(v_order), 'stockAction', 'none');
  end if;

  if v_order.status <> 'cancelled' and p_new_status = 'cancelled' then
    update public.inventory i
    set stock_quantity = i.stock_quantity + agg.qty
    from (
      select oi.product_id, sum(oi.quantity)::integer as qty
      from public.order_items oi
      where oi.order_id = p_order_id and oi.product_id is not null
      group by oi.product_id
    ) agg
    where i.product_id = agg.product_id;
    v_stock_action := 'restored';
  elsif v_order.status = 'cancelled' and p_new_status <> 'cancelled' then
    perform 1
    from public.inventory i
    join (
      select oi.product_id
      from public.order_items oi
      where oi.order_id = p_order_id and oi.product_id is not null
      group by oi.product_id
    ) req on req.product_id = i.product_id
    order by i.product_id
    for update of i;

    if exists (
      select 1
      from (
        select oi.product_id, sum(oi.quantity)::integer as qty
        from public.order_items oi
        where oi.order_id = p_order_id and oi.product_id is not null
        group by oi.product_id
      ) req
      left join public.inventory i on i.product_id = req.product_id
      where i.product_id is null or i.stock_quantity < req.qty
    ) then
      raise exception 'Insufficient stock to reopen this cancelled order.';
    end if;

    update public.inventory i
    set stock_quantity = i.stock_quantity - agg.qty
    from (
      select oi.product_id, sum(oi.quantity)::integer as qty
      from public.order_items oi
      where oi.order_id = p_order_id and oi.product_id is not null
      group by oi.product_id
    ) agg
    where i.product_id = agg.product_id;
    v_stock_action := 'deducted';
  end if;

  update public.orders
  set status = p_new_status
  where id = p_order_id
  returning * into v_order;

  return jsonb_build_object('order', to_jsonb(v_order), 'stockAction', v_stock_action);
end;
$$;

revoke all on function public.admin_update_order_status(uuid,text)
  from public, anon, authenticated;
grant execute on function public.admin_update_order_status(uuid,text)
  to service_role;
