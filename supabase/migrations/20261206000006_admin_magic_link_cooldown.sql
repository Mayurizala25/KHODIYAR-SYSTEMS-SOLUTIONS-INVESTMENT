-- Enforce one admin magic-link email request per address every 60 seconds.
-- The service-role-only RPC keeps the cooldown atomic across app instances.
create table if not exists public.admin_magic_link_cooldowns (
  email text primary key,
  last_requested_at timestamptz not null
);

alter table public.admin_magic_link_cooldowns enable row level security;
revoke all on public.admin_magic_link_cooldowns from anon, authenticated, public;

create or replace function public.claim_admin_magic_link_email(requested_email text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed boolean := false;
begin
  insert into public.admin_magic_link_cooldowns (email, last_requested_at)
  values (lower(trim(requested_email)), now())
  on conflict (email) do update
    set last_requested_at = excluded.last_requested_at
    where public.admin_magic_link_cooldowns.last_requested_at <= now() - interval '60 seconds'
  returning true into claimed;

  return coalesce(claimed, false);
end;
$$;

revoke all on function public.claim_admin_magic_link_email(text) from public, anon, authenticated;
grant execute on function public.claim_admin_magic_link_email(text) to service_role;
