-- Phase 2 authentication/profile security hardening.
-- Profile role is server-managed; users may only update their own contact details.
alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- Keep an existing authenticated role-protection trigger active and ensure the
-- self-service insert policy can only create a student profile for its own UID.
drop policy if exists "Users can create their own student profile" on public.profiles;
create policy "Users can create their own student profile"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()) and role = 'student'::public.user_role);

revoke all on function public.protect_profile_role() from public;
revoke all on function public.protect_property_status() from public;
