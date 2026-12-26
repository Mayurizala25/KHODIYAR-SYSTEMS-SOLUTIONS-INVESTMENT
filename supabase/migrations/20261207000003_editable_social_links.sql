alter table public.store_settings
  add column if not exists facebook_url text not null default 'https://www.facebook.com/nilesh.shingala.7',
  add column if not exists instagram_url text not null default 'https://www.instagram.com/khodiyarsystemsolution/';
