-- KHODIYAR Platform — Customers Table, Order Link & Schema Grants

-- 1. Customers table
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  mobile text not null unique,
  email text not null,
  default_address text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_user_id on public.customers(user_id);

drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

-- Link orders to customers
alter table public.orders
  add column if not exists customer_id uuid references public.customers(id) on delete set null;

create index if not exists idx_orders_customer_id on public.orders(customer_id);

-- Enable RLS on customers
alter table public.customers enable row level security;

drop policy if exists "Customers can view own record" on public.customers;
create policy "Customers can view own record"
  on public.customers for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Customers can update own record" on public.customers;
create policy "Customers can update own record"
  on public.customers for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "Admins can manage customers" on public.customers;
create policy "Admins can manage customers"
  on public.customers for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Explicit schema & table grants (RLS still enforces row-level access)
grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories, public.products, public.inventory to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, update on public.customers to authenticated;
grant select on public.orders, public.order_items to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
