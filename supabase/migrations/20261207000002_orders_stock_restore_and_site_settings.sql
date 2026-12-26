-- Extend store_settings with editable business, contact, and homepage content.
-- Existing gst_rate_percent and is_price_inclusive values are preserved.
alter table public.store_settings
  add column if not exists business_name text not null default 'KHODIYAR',
  add column if not exists business_tagline text not null default 'SYSTEMS · SOLUTIONS · INVESTMENT',
  add column if not exists business_description text not null default 'Your Trusted Partner for Computer Hardware, IT Services and Investments.',
  add column if not exists primary_phones jsonb not null default '["70166 36711", "98244 72049"]'::jsonb,
  add column if not exists support_phones jsonb not null default '["88666 46313", "98629 26213"]'::jsonb,
  add column if not exists whatsapp_number text not null default '917016636711',
  add column if not exists email text not null default 'info@khodiyarsystems.com',
  add column if not exists address text not null default 'Atlantis Hill, SF 33, Raiya Dhar Road, Near Ramapir Chowkdi, Rajkot - 360007',
  add column if not exists business_hours text not null default 'Please call or message us on WhatsApp to confirm current shop timings before visiting.',
  add column if not exists investment_contact_person text not null default 'Nilesh Bhai',
  add column if not exists investment_whatsapp_display text not null default '88666 45313',
  add column if not exists investment_whatsapp_url text not null default 'https://wa.me/918866645313',
  add column if not exists angel_one_url text not null default 'https://angel-one.onelink.me/Wjgr/8u7rkdm9',
  add column if not exists homepage_content jsonb not null default '{
    "heroEyebrow": "Computer Hardware & IT Solutions",
    "heroTitleLine1": "Power Your Setup.",
    "heroTitleLine2": "Build Your ",
    "heroTitleHighlight": "Future.",
    "heroSubtitle": "Premium Computer Hardware, Sales and Technical Support",
    "heroPrimaryCta": "Shop Now",
    "heroSecondaryCta": "Our Services",
    "hotSellingTitle": "Hot Selling Products",
    "investmentBadge": "FREE DEMAT ACCOUNT OPENING",
    "investmentTitle": "KHODIYAR Investment",
    "investmentPartner": "Partner: Angel One",
    "servicesTitle": "Our Services",
    "servicesCardTitle": "Request a Service",
    "servicesCardSubtitle": "Get help with your computer issue.",
    "contactSectionTitle": "Get in Touch",
    "contactSectionSubtitle": "Have a question or repair need? Fill the service request form and send directly on WhatsApp."
  }'::jsonb;

-- Atomic order status transition with automatic stock restoration on cancellation.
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
  if p_new_status not in ('confirmed_cod', 'paid_upi_qr', 'processing', 'shipped', 'delivered', 'cancelled') then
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
    return jsonb_build_object(
      'order', to_jsonb(v_order),
      'stockAction', 'none'
    );
  end if;

  if v_order.status <> 'cancelled' and p_new_status = 'cancelled' then
    update public.inventory i
    set stock_quantity = i.stock_quantity + agg.qty
    from (
      select oi.product_id, sum(oi.quantity)::integer as qty
      from public.order_items oi
      where oi.order_id = p_order_id
        and oi.product_id is not null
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
      where oi.order_id = p_order_id
        and oi.product_id is not null
      group by oi.product_id
    ) req on req.product_id = i.product_id
    order by i.product_id
    for update of i;

    if exists (
      select 1
      from (
        select oi.product_id, sum(oi.quantity)::integer as qty
        from public.order_items oi
        where oi.order_id = p_order_id
          and oi.product_id is not null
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
      where oi.order_id = p_order_id
        and oi.product_id is not null
      group by oi.product_id
    ) agg
    where i.product_id = agg.product_id;

    v_stock_action := 'deducted';
  end if;

  update public.orders
  set status = p_new_status
  where id = p_order_id
  returning * into v_order;

  return jsonb_build_object(
    'order', to_jsonb(v_order),
    'stockAction', v_stock_action
  );
end;
$$;

revoke all on function public.admin_update_order_status(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_update_order_status(uuid, text) to service_role;
