-- Allow SQL Editor (postgres) and server-side service_role to manage roles,
-- while still blocking any regular authenticated user from self-escalating.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_user not in ('postgres', 'supabase_admin', 'service_role')
       and coalesce(auth.role(), '') <> 'service_role'
       and not public.is_admin() then
      raise exception 'Only administrators can change user roles.';
    end if;
  end if;
  return new;
end;
$$;

-- Assign role = 'admin' to the verified KHODIYAR admin user
update public.profiles
set role = 'admin'
where id = '3297fb5b-74c8-4eca-9682-e2ad0ec91cf6';
