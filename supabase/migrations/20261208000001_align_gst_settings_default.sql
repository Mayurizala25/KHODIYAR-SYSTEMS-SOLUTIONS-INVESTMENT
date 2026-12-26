-- Keep the GST default aligned with the application fallback for new installs.
-- Preserve an existing Admin Settings rate and inclusive/exclusive selection.
alter table public.store_settings
  alter column gst_rate_percent set default 18.00;

insert into public.store_settings (id, gst_rate_percent, is_price_inclusive)
values ('default', 18.00, true)
on conflict (id) do nothing;
