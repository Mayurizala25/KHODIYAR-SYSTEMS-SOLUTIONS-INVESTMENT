-- KHODIYAR Platform — Initial Schema
-- Tables: categories, products, inventory, profiles, orders, order_items
-- Note: WhatsApp service enquiries are intentionally NOT stored in the database.

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  slug text not null unique,
  category_id uuid not null references public.categories(id) on delete restrict,
  brand text not null,
  price numeric(12, 2) not null check (price >= 0),
  mrp numeric(12, 2) not null check (mrp >= 0),
  discount_percent integer not null default 0 check (discount_percent between 0 and 100),
  image text not null,
  short_specs text,
  description text not null,
  warranty text not null,
  specifications jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_active_featured on public.products(is_active, is_featured);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 3. Inventory
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products(id) on delete cascade,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  stock_status text not null generated always as (
    case
      when stock_quantity <= 0 then 'out_of_stock'
      when stock_quantity <= low_stock_threshold then 'low_stock'
      else 'in_stock'
    end
  ) stored,
  updated_at timestamptz not null default now()
);

create trigger trg_inventory_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

-- 4. Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  mobile text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 5. Orders (Permanent COD & UPI order storage)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_mobile text not null,
  customer_email text not null,
  delivery_address text not null,
  payment_method text not null check (payment_method in ('cod', 'upi_qr')),
  base_amount numeric(12, 2) not null check (base_amount >= 0),
  gst_rate_percent numeric(5, 2) not null default 18.00,
  gst_amount numeric(12, 2) not null check (gst_amount >= 0),
  final_payable_amount numeric(12, 2) not null check (final_payable_amount >= 0),
  status text not null check (
    status in ('confirmed_cod', 'paid_upi_qr', 'processing', 'shipped', 'delivered', 'cancelled')
  ),
  razorpay_qr_code_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 6. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_sku text not null,
  product_name text not null,
  product_slug text not null,
  product_image text not null,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);
