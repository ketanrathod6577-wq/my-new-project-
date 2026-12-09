-- Repair owner onboarding and listing resubmission while keeping role/status
-- changes behind narrowly scoped, authenticated RPCs.

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and not public.is_admin()
     and not (
       current_setting('app.allow_owner_registration', true) = 'on'
       and old.role = 'student'::public.user_role
       and new.role = 'owner'::public.user_role
     ) then
    raise exception 'Only an administrator or the owner-registration flow can change account roles';
  end if;
  return new;
end;
$$;

create or replace function public.request_owner_role()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  perform set_config('app.allow_owner_registration', 'on', true);
  update public.profiles
  set role = 'owner'::public.user_role,
      updated_at = now()
  where id = (select auth.uid())
    and role = 'student'::public.user_role;

  if not found and not exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'owner'::public.user_role
  ) then
    raise exception 'Could not enable owner access for this account';
  end if;
end;
$$;

revoke all on function public.request_owner_role() from public;
grant execute on function public.request_owner_role() to authenticated;

create or replace function public.protect_property_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status
     and not public.is_admin()
     and not (
       current_setting('app.allow_owner_resubmission', true) = 'on'
       and old.owner_id = (select auth.uid())
       and new.owner_id = old.owner_id
       and old.status in ('approved'::public.property_status, 'rejected'::public.property_status)
       and new.status = 'pending'::public.property_status
     ) then
    raise exception 'Only an administrator or the owner resubmission flow can change listing status';
  end if;
  return new;
end;
$$;

create or replace function public.resubmit_property(
  p_property_id uuid,
  p_name text,
  p_monthly_rent integer,
  p_description text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  if p_name is null or char_length(btrim(p_name)) not between 1 and 120 then
    raise exception 'Property name must be between 1 and 120 characters';
  end if;
  if p_monthly_rent is null or p_monthly_rent < 1 then
    raise exception 'Monthly rent must be a positive whole number';
  end if;
  if p_description is null or char_length(p_description) > 5000 then
    raise exception 'Description must be at most 5000 characters';
  end if;

  perform set_config('app.allow_owner_resubmission', 'on', true);
  update public.properties
  set name = btrim(p_name),
      monthly_rent = p_monthly_rent,
      description = p_description,
      status = 'pending'::public.property_status,
      verified_at = null,
      updated_at = now()
  where id = p_property_id
    and owner_id = (select auth.uid())
    and status in ('approved'::public.property_status, 'rejected'::public.property_status);

  if not found then
    raise exception 'Listing not found, not owned by you, or not eligible for resubmission';
  end if;

  update public.verification_requests
  set status = 'pending', reviewed_by = null, reviewed_at = null, created_at = now()
  where property_id = p_property_id;

  if not found then
    insert into public.verification_requests (property_id, owner_id, status)
    values (p_property_id, (select auth.uid()), 'pending');
  end if;
end;
$$;

revoke all on function public.resubmit_property(uuid, text, integer, text) from public;
grant execute on function public.resubmit_property(uuid, text, integer, text) to authenticated;
