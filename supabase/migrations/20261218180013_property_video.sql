begin;

create function public.can_upload_property_video(p_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.properties p
    where p.id = p_id and p.status = 'draft' and app_private.can_edit_property(p.id)
      and not exists (select 1 from public.property_images i where i.property_id = p.id and i.purpose = 'video')
  )
$$;

create function public.register_property_video(p_id uuid, p_provider text, p_path text, p_bytes bigint, p_alt text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  media_key uuid;
  video_key uuid;
begin
  perform 1 from public.properties where id = p_id and status = 'draft' and app_private.can_edit_property(id) for update;
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;

  if coalesce(length(p_provider), 0) not between 1 and 128
    or coalesce(p_path, '') !~ ('^/staging/properties/' || p_id::text || '/[a-f0-9-]{36}\.mp4$')
    or coalesce(p_bytes, 0) not between 1 and 4000000
    or coalesce(length(trim(p_alt)), 0) not between 1 and 300
    or exists (select 1 from public.property_images where property_id = p_id and purpose = 'video')
  then raise exception 'invalid video or video already attached' using errcode = '23514';
  end if;

  insert into public.media(provider_id, storage_path, mime, byte_size, created_by)
    values(p_provider, p_path, 'video/mp4', p_bytes, auth.uid()) returning id into media_key;
  insert into public.property_images(property_id, media_id, purpose, alt)
    values(p_id, media_key, 'video', trim(p_alt)) returning id into video_key;
  return video_key;
end $$;

revoke execute on function public.can_upload_property_video(uuid),
  public.register_property_video(uuid,text,text,bigint,text) from public,anon,authenticated,service_role;
grant execute on function public.can_upload_property_video(uuid),
  public.register_property_video(uuid,text,text,bigint,text) to authenticated;

commit;
