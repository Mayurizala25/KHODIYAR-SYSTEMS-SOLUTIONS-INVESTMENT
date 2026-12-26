-- Allow categories to be deleted while preserving their assigned products.
alter table public.products
  alter column category_id drop not null;

create or replace function public.admin_delete_category(
  p_category_id uuid,
  p_reassignment_category_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_category public.categories%rowtype;
  v_unassigned integer := 0;
begin
  select * into v_category
  from public.categories
  where id = p_category_id
  for update;

  if not found then
    raise exception 'Category not found.';
  end if;

  update public.products
  set category_id = null
  where category_id = p_category_id;
  get diagnostics v_unassigned = row_count;

  delete from public.categories where id = p_category_id;

  return jsonb_build_object(
    'deletedCategoryId', p_category_id,
    'unassignedProductCount', v_unassigned
  );
end;
$$;

revoke all on function public.admin_delete_category(uuid, uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_category(uuid, uuid) to service_role;
