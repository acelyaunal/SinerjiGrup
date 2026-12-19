begin;
revoke all on public.audit_logs,public.property_status_history from service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('property-private','property-private',false,8000000,array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy property_private_read on storage.objects for select to authenticated
  using (bucket_id='property-private' and (select app_private.admin()));
create policy property_private_insert on storage.objects for insert to authenticated
  with check (bucket_id='property-private' and (select app_private.admin())
    and name ~ '^[a-f0-9-]{36}/[a-zA-Z0-9_-]+\.(pdf|jpg|jpeg|png)$');
create policy property_private_delete on storage.objects for delete to authenticated
  using (bucket_id='property-private' and (select app_private.admin()));

create function public.create_customer_lead(
  p_name text,p_kind public.lead_kind,p_email text default null,p_phone text default null,
  p_message text default null,p_property uuid default null,p_staff uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare customer_key uuid; lead_key uuid; assignee uuid := p_staff;
begin
  if not app_private.admin() then
    if app_private.role() is distinct from 'consultant' or (p_staff is not null and p_staff is distinct from auth.uid())
    then raise exception 'forbidden' using errcode='42501'; end if;
    assignee := auth.uid();
  end if;
  if assignee is not null and not exists (select 1 from public.profiles where id=assignee and active and role='consultant')
  then raise exception 'invalid consultant' using errcode='23514'; end if;
  if p_property is not null and not app_private.can_read_property(p_property)
    then raise exception 'forbidden' using errcode='42501'; end if;
  if nullif(trim(p_name),'') is null or (p_email is not null and p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')
    or (p_phone is not null and p_phone !~ '^\+[1-9][0-9]{7,14}$')
  then raise exception 'invalid contact' using errcode='23514'; end if;

  insert into public.customers(assigned_to,name,email,phone) values(assignee,trim(p_name),lower(p_email),p_phone)
  returning id into customer_key;
  insert into public.leads(customer_id,property_id,kind,message) values(customer_key,p_property,p_kind,p_message)
  returning id into lead_key;
  return lead_key;
end $$;
revoke execute on function public.create_customer_lead(text,public.lead_kind,text,text,text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.create_customer_lead(text,public.lead_kind,text,text,text,uuid,uuid) to authenticated;
commit;
