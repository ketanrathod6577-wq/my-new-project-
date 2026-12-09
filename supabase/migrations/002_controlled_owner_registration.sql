-- Allow controlled owner registration.
-- Public signup is intentionally still not allowed to grant admin or owner role.
-- Owner role promotion must be reviewed by an administrator or secure server-side process.
create or replace function public.request_owner_role()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from auth.users where id = auth.uid()) then
    raise exception 'Authentication required';
  end if;

  update public.profiles
  set role = 'owner'
  where id = auth.uid() and role = 'student';
end;
$$;

revoke all on function public.request_owner_role() from public;
grant execute on function public.request_owner_role() to authenticated;
