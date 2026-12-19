begin;

-- Check capacity before sending a private file to the provider. Registration
-- continues to enforce the same limit under the property's transactional lock.
create or replace function public.can_upload_property_image(p_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.properties p
    where p.id=p_id and p.status='draft' and app_private.can_edit_property(p.id)
      and not exists (
        select 1 from public.property_images i
        where i.property_id=p.id and i.purpose='gallery' and i.position>=39
      )
  )
$$;

commit;
