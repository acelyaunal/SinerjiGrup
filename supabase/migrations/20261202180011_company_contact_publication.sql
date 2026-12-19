begin;

create table app_private.company_contact_versions (
  id uuid primary key default gen_random_uuid(),
  phone text check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$'),
  email text check (email is null or (length(email)<=254 and email ~ '^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')),
  state text not null default 'draft' check (state in ('draft','reviewed','published','superseded')),
  created_by uuid not null,
  created_at timestamptz not null default statement_timestamp(),
  reviewed_by uuid,
  review_reference text,
  published_at timestamptz,
  check (num_nonnulls(phone,email)>0)
);
create unique index company_contact_one_published on app_private.company_contact_versions ((true)) where state='published';
create table app_private.company_contact_events (
  id bigint generated always as identity primary key,
  version_id uuid not null references app_private.company_contact_versions,
  action text not null,
  actor uuid not null,
  prior_version_id uuid references app_private.company_contact_versions,
  occurred_at timestamptz not null default statement_timestamp()
);
alter table app_private.company_contact_versions enable row level security;
alter table app_private.company_contact_events enable row level security;
revoke all on app_private.company_contact_versions, app_private.company_contact_events from public,anon,authenticated,service_role;

create function public.company_contact_workflow(p_action text,p_id uuid default null,p_phone text default null,
  p_email text default null,p_reference text default null) returns boolean
language plpgsql security definer set search_path='' as $$
declare target app_private.company_contact_versions%rowtype; identifier uuid; prior_id uuid;
begin
  if not app_private.admin() then return false; end if;
  perform pg_advisory_xact_lock(583962482);
  if p_action='draft' then
    insert into app_private.company_contact_versions(phone,email,created_by)
    values(nullif(trim(p_phone),''),nullif(trim(p_email),''),auth.uid()) returning id into identifier;
  else
    select * into target from app_private.company_contact_versions where id=p_id for update;
    if not found then return false; end if;
    identifier := target.id;
    if p_action='review' and target.state='draft' and target.created_by<>auth.uid()
      and coalesce(length(trim(p_reference)),0) between 4 and 240 then
      update app_private.company_contact_versions set state='reviewed',reviewed_by=auth.uid(),review_reference=trim(p_reference) where id=identifier;
    elsif p_action in ('publish','rollback') and app_private.role()::text='super_admin'
      and ((p_action='publish' and target.state='reviewed' and target.reviewed_by<>auth.uid())
        or (p_action='rollback' and target.state='superseded' and target.published_at is not null)) then
      update app_private.company_contact_versions set state='superseded' where state='published' returning id into prior_id;
      update app_private.company_contact_versions set state='published',published_at=statement_timestamp() where id=identifier;
    elsif p_action='withdraw' and target.state='published' and app_private.role()::text='super_admin' then
      update app_private.company_contact_versions set state='superseded' where id=identifier;
      prior_id:=identifier;
    else return false;
    end if;
  end if;
  insert into app_private.company_contact_events(version_id,action,actor,prior_version_id)
    values(identifier,p_action,auth.uid(),prior_id);
  return true;
end $$;

create function public.company_contact_staff() returns jsonb
language sql stable security definer set search_path='' as $$
  select case when app_private.admin() then jsonb_build_object(
    'versions',coalesce((select jsonb_agg(to_jsonb(v) order by v.created_at desc) from
      (select * from app_private.company_contact_versions order by created_at desc limit 50) v),'[]'),
    'events',coalesce((select jsonb_agg(to_jsonb(e) order by e.id desc) from
      (select * from app_private.company_contact_events order by id desc limit 50) e),'[]')
  ) end
$$;

create function public.company_contact_public() returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object('phone',phone,'email',email)
  from app_private.company_contact_versions where state='published'
$$;

revoke execute on function public.company_contact_workflow(text,uuid,text,text,text),public.company_contact_staff(),public.company_contact_public()
from public,anon,authenticated,service_role;
grant execute on function public.company_contact_workflow(text,uuid,text,text,text),public.company_contact_staff() to authenticated;
grant execute on function public.company_contact_public() to anon,authenticated;
commit;
