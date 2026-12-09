-- Keep property photo storage aligned with the application and provide an atomic,
-- admin-only review operation so listing and verification states cannot diverge.

update storage.buckets
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'property-images';

create or replace function public.review_property(
  p_property_id uuid,
  p_status public.property_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not public.is_admin() then
    raise exception 'Administrator access is required';
  end if;

  if p_status not in ('approved'::public.property_status, 'rejected'::public.property_status) then
    raise exception 'Review status must be approved or rejected';
  end if;

  update public.properties
  set status = p_status,
      verified_at = case when p_status = 'approved'::public.property_status then now() else null end,
      updated_at = now()
  where id = p_property_id
    and status = 'pending'::public.property_status;

  if not found then
    raise exception 'Listing not found or no longer awaiting review';
  end if;

  update public.verification_requests
  set status = p_status::text,
      reviewed_by = (select auth.uid()),
      reviewed_at = now()
  where property_id = p_property_id
    and status = 'pending';
end;
$$;

revoke all on function public.review_property(uuid, public.property_status) from public;
grant execute on function public.review_property(uuid, public.property_status) to authenticated;
