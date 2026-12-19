begin;
create function app_private.role() returns public.staff_role language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id=auth.uid() and active
$$;
create function app_private.admin() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(app_private.role() in ('super_admin','admin'),false)
$$;
create function app_private.editor() returns boolean language sql stable security definer set search_path = '' as $$
  select app_private.admin() or coalesce(app_private.role()='content_editor',false)
$$;
create function app_private.owns_consultant(target uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(app_private.role()='consultant',false) and exists
    (select 1 from public.consultants where id=target and profile_id=auth.uid())
$$;
create function app_private.can_read_property(target uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select app_private.admin() or exists (select 1 from public.properties where id=target and app_private.owns_consultant(consultant_id))
$$;
create function app_private.can_edit_property(target uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select app_private.admin() or exists (select 1 from public.properties where id=target and status='draft' and app_private.owns_consultant(consultant_id))
$$;
create function app_private.can_access_customer(target uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select app_private.admin() or (coalesce(app_private.role()='consultant',false) and exists
    (select 1 from public.customers where id=target and assigned_to=auth.uid()))
$$;
create function app_private.can_access_lead(target uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select app_private.admin() or exists (select 1 from public.leads where id=target and app_private.can_access_customer(customer_id))
$$;
create function app_private.has_authorization(target uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.property_authorizations a
    join public.property_documents d on d.id=a.document_id
    join storage.objects o on o.bucket_id='property-private' and o.name=d.object_key
    where a.property_id=target and a.revoked_at is null
      and a.starts_at <= statement_timestamp() and a.expires_at > statement_timestamp()
  )
$$;

revoke execute on all functions in schema app_private from public, anon, authenticated;
grant execute on function app_private.role(), app_private.admin(), app_private.editor(),
  app_private.owns_consultant(uuid), app_private.can_read_property(uuid), app_private.can_edit_property(uuid),
  app_private.can_access_customer(uuid), app_private.can_access_lead(uuid) to authenticated;

grant select on public.profiles,public.consultants to authenticated;
create policy profiles_read on public.profiles for select to authenticated
  using ((id=(select auth.uid()) and active) or (select app_private.admin()));
create policy consultants_read on public.consultants for select to authenticated
  using ((select app_private.admin()) or app_private.owns_consultant(id));
grant insert,update on public.consultants to authenticated;
create policy consultants_admin on public.consultants for all to authenticated
  using ((select app_private.admin())) with check ((select app_private.admin()));

do $$
declare name text;
begin
  foreach name in array array['cities','districts','neighborhoods','property_types'] loop
    execute format('grant select,insert,update on public.%I to authenticated',name);
    execute format('create policy staff_read on public.%I for select to authenticated using ((select app_private.role()) is not null)',name);
    execute format('create policy admin_write on public.%I for all to authenticated using ((select app_private.admin())) with check ((select app_private.admin()))',name);
  end loop;
end $$;

grant select on public.properties to authenticated;
grant insert (slug,reference,title,description,type_id,kind,deal,district_id,neighborhood_id,consultant_id,featured,show_district_map,price,gross_area,net_area,rooms,building_age,floor,heating,furnished,zoning,road_access,usage,frontage) on public.properties to authenticated;
grant update (slug,reference,title,description,type_id,kind,deal,district_id,neighborhood_id,featured,show_district_map,price,gross_area,net_area,rooms,building_age,floor,heating,furnished,zoning,road_access,usage,frontage) on public.properties to authenticated;
create policy properties_read on public.properties for select to authenticated
  using ((select app_private.admin()) or app_private.owns_consultant(consultant_id));
create policy properties_insert on public.properties for insert to authenticated
  with check ((select app_private.admin()) or (status='draft' and app_private.owns_consultant(consultant_id)));
create policy properties_update on public.properties for update to authenticated
  using ((select app_private.admin()) or (status='draft' and app_private.owns_consultant(consultant_id)))
  with check ((select app_private.admin()) or (status='draft' and app_private.owns_consultant(consultant_id)));

grant select on public.property_status_history to authenticated;
create policy history_read on public.property_status_history for select to authenticated using (app_private.can_read_property(property_id));

grant select,insert,update on public.property_documents,public.property_authorizations to authenticated;
create policy documents_admin on public.property_documents for all to authenticated
  using ((select app_private.admin())) with check ((select app_private.admin()));
create policy authorizations_admin on public.property_authorizations for all to authenticated
  using ((select app_private.admin())) with check ((select app_private.admin()) and verified_by=(select auth.uid()));

grant select on public.media to authenticated;
create policy media_read on public.media for select to authenticated
  using ((select app_private.admin()) or ((select app_private.role())='consultant' and created_by=(select auth.uid())));

grant select on public.property_images, public.property_features to authenticated;
grant insert (property_id,label), update (label), delete on public.property_features to authenticated;
create policy property_media_read on public.property_images for select to authenticated using (app_private.can_read_property(property_id));
create policy property_features_read on public.property_features for select to authenticated using (app_private.can_read_property(property_id));
create policy property_features_write on public.property_features for all to authenticated
  using (app_private.can_edit_property(property_id)) with check (app_private.can_edit_property(property_id));

grant select on public.customers,public.leads,public.appointments,public.customer_activities to authenticated;
grant insert (assigned_to,name,email,phone),update (name,email,phone) on public.customers to authenticated;
grant insert (customer_id,property_id,kind,message),update (message,state) on public.leads to authenticated;
grant insert (lead_id,starts_at,ends_at),update (starts_at,ends_at,state) on public.appointments to authenticated;
grant insert (customer_id,kind,body) on public.customer_activities to authenticated;

create policy customers_read on public.customers for select to authenticated using (app_private.can_access_customer(id));
create policy customers_insert on public.customers for insert to authenticated
  with check ((select app_private.admin()) or ((select app_private.role())='consultant' and assigned_to=(select auth.uid())));
create policy customers_update on public.customers for update to authenticated
  using (app_private.can_access_customer(id)) with check (app_private.can_access_customer(id));
create policy leads_read on public.leads for select to authenticated using (app_private.can_access_customer(customer_id));
create policy leads_insert on public.leads for insert to authenticated with check
  (app_private.can_access_customer(customer_id) and (property_id is null or app_private.can_read_property(property_id)));
create policy leads_update on public.leads for update to authenticated
  using (app_private.can_access_customer(customer_id)) with check (app_private.can_access_customer(customer_id));
create policy appointments_read on public.appointments for select to authenticated using (app_private.can_access_lead(lead_id));
create policy appointments_write on public.appointments for all to authenticated
  using (app_private.can_access_lead(lead_id)) with check (app_private.can_access_lead(lead_id));
create policy activities_read on public.customer_activities for select to authenticated using (app_private.can_access_customer(customer_id));
create policy activities_insert on public.customer_activities for insert to authenticated with check
  (app_private.can_access_customer(customer_id) and actor_id=(select auth.uid()));

grant select on public.articles,public.article_categories to authenticated;
grant select (slug,title,body,kind,published_at) on public.articles to anon;
grant insert (category_id,district_id,kind,slug,title,body),update (category_id,district_id,kind,slug,title,body) on public.articles to authenticated;
grant insert,update on public.article_categories to authenticated;
create policy articles_public on public.articles for select to anon,authenticated
  using (status='published' and published_at <= statement_timestamp());
create policy articles_editor_read on public.articles for select to authenticated using ((select app_private.editor()));
create policy articles_editor_insert on public.articles for insert to authenticated with check
  ((select app_private.editor()) and status='draft' and author_id=(select auth.uid()));
create policy articles_editor_update on public.articles for update to authenticated
  using ((select app_private.admin()) or ((select app_private.editor()) and status='draft' and author_id=(select auth.uid())))
  with check ((select app_private.admin()) or ((select app_private.editor()) and status='draft' and author_id=(select auth.uid())));
create policy categories_editor on public.article_categories for all to authenticated
  using ((select app_private.editor())) with check ((select app_private.editor()));

do $$
declare name text;
begin
  foreach name in array array['site_settings','seo_metadata','redirects'] loop
    execute format('grant select,insert,update on public.%I to authenticated',name);
    execute format('create policy admin_only on public.%I for all to authenticated using ((select app_private.admin())) with check ((select app_private.admin()))',name);
  end loop;
end $$;
grant select on public.audit_logs to authenticated;
create policy audit_admin on public.audit_logs for select to authenticated using ((select app_private.admin()));

create function public.current_staff_role() returns public.staff_role language sql stable security definer set search_path = '' as $$
  select app_private.role()
$$;

create function public.set_staff_access(p_user uuid,p_name text,p_role public.staff_role,p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if app_private.role() is distinct from 'super_admin' then raise exception 'forbidden' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(706129);
  if app_private.role() is distinct from 'super_admin' then raise exception 'forbidden' using errcode='42501'; end if;
  if (p_role <> 'super_admin' or not p_active) and exists
    (select 1 from public.profiles where id=p_user and role='super_admin' and active)
    and not exists (select 1 from public.profiles where id<>p_user and role='super_admin' and active)
  then raise exception 'last active super admin' using errcode='23514'; end if;
  insert into public.profiles(id,display_name,role,active) values(p_user,p_name,p_role,p_active)
  on conflict(id) do update set display_name=excluded.display_name,role=excluded.role,active=excluded.active;
end $$;

create function public.transition_property(p_id uuid,p_next public.property_status)
returns void language plpgsql security definer set search_path = '' as $$
declare row public.properties%rowtype; administrator boolean := app_private.admin();
begin
  select * into row from public.properties where id=p_id and app_private.can_read_property(id) for update;
  if not found then raise exception 'forbidden' using errcode='42501'; end if;
  if not administrator and not (row.status='draft' and p_next='pending-verification')
  then raise exception 'forbidden' using errcode='42501'; end if;
  if not coalesce(case row.status
    when 'draft' then p_next in ('pending-verification','archived')
    when 'pending-verification' then p_next in ('draft','published','archived')
    when 'published' then p_next in ('draft','reserved','sold','rented','archived')
    when 'reserved' then p_next in ('draft','published','sold','rented','archived')
    when 'sold' then p_next='archived'
    when 'rented' then p_next='archived'
    when 'archived' then p_next='draft'
  end,false) then raise exception 'invalid transition' using errcode='23514'; end if;
  if p_next in ('published','reserved','sold','rented') and (row.is_demo or not app_private.has_authorization(row.id))
  then raise exception 'current authorization required' using errcode='23514'; end if;
  update public.properties set status=p_next,
    published_at=case when p_next='published' then coalesce(published_at,statement_timestamp()) else published_at end,
    approved_at=case when p_next='published' then statement_timestamp() else approved_at end,
    approved_by=case when p_next='published' then auth.uid() else approved_by end
  where id=row.id;
end $$;

create function public.assign_customer(p_id uuid,p_staff uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app_private.admin() then raise exception 'forbidden' using errcode='42501'; end if;
  if p_staff is not null and not exists (select 1 from public.profiles where id=p_staff and role='consultant' and active)
  then raise exception 'invalid consultant' using errcode='23514'; end if;
  update public.customers set assigned_to=p_staff where id=p_id;
end $$;

create function public.assign_property(p_id uuid,p_consultant uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app_private.admin() then raise exception 'forbidden' using errcode='42501'; end if;
  if p_consultant is not null and not exists (
    select 1 from public.consultants c join public.profiles p on p.id=c.profile_id where c.id=p_consultant and p.active and p.role='consultant'
  ) then raise exception 'invalid consultant' using errcode='23514'; end if;
  update public.properties set consultant_id=p_consultant where id=p_id;
end $$;

create function public.publish_article(p_id uuid,p_publish boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app_private.admin() then raise exception 'forbidden' using errcode='42501'; end if;
  update public.articles set status=case when p_publish then 'published'::public.publication_status else 'archived'::public.publication_status end,
    published_at=case when p_publish then statement_timestamp() else null end where id=p_id;
end $$;

create function public.can_upload_property_image(p_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.properties where id=p_id and status='draft' and app_private.can_edit_property(id))
$$;

create function public.register_property_image(p_id uuid,p_provider text,p_path text,p_mime text,p_bytes bigint,p_alt text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare media_key uuid; image_key uuid; next_position int;
begin
  perform 1 from public.properties where id=p_id and status='draft' and app_private.can_edit_property(id) for update;
  if not found then raise exception 'forbidden' using errcode='42501'; end if;
  if p_path !~ ('^/staging/properties/' || p_id::text || '/[a-f0-9-]{36}\.webp$')
    or p_mime <> 'image/webp' or p_bytes not between 1 and 4000000 then
    raise exception 'invalid media' using errcode='23514';
  end if;
  select coalesce(max(position)+1,0) into next_position from public.property_images where property_id=p_id and purpose='gallery';
  if next_position >= 40 then raise exception 'image limit' using errcode='23514'; end if;
  insert into public.media(provider_id,storage_path,mime,byte_size,created_by) values(p_provider,p_path,p_mime,p_bytes,auth.uid()) returning id into media_key;
  insert into public.property_images(property_id,media_id,position,alt) values(p_id,media_key,next_position,p_alt) returning id into image_key;
  return image_key;
end $$;

create function public.approve_property_media(p_media uuid,p_public_path text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app_private.admin() then raise exception 'forbidden' using errcode='42501'; end if;
  update public.media set public_path=p_public_path,reviewed_at=statement_timestamp(),reviewed_by=auth.uid()
    where id=p_media and (p_public_path is null or exists (
      select 1 from public.property_images i where i.media_id=p_media
        and starts_with(p_public_path,'/public/properties/' || i.property_id::text || '/')
    ));
  if not found then raise exception 'unknown media or invalid path' using errcode='23514'; end if;
end $$;

revoke execute on function public.current_staff_role(),public.set_staff_access(uuid,text,public.staff_role,boolean),
  public.transition_property(uuid,public.property_status),public.assign_customer(uuid,uuid),public.assign_property(uuid,uuid),
  public.publish_article(uuid,boolean),public.can_upload_property_image(uuid),
  public.register_property_image(uuid,text,text,text,bigint,text),public.approve_property_media(uuid,text)
  from public,anon,authenticated;
grant execute on function public.current_staff_role(),public.set_staff_access(uuid,text,public.staff_role,boolean),
  public.transition_property(uuid,public.property_status),public.assign_customer(uuid,uuid),public.assign_property(uuid,uuid),
  public.publish_article(uuid,boolean),public.can_upload_property_image(uuid),
  public.register_property_image(uuid,text,text,text,bigint,text),public.approve_property_media(uuid,text)
  to authenticated;
commit;
