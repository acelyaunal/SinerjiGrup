begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create type public.crm_stage as enum ('new','contacted','needs','presented','appointment','met','negotiation','completed','lost');
alter table public.customers
  add column customer_type text check(customer_type in ('buyer','tenant','owner','investor','other')),
  add column preferred_location text check(length(preferred_location)<=150),
  add column budget_min numeric(14,2) check(budget_min>=0),
  add column budget_max numeric(14,2) check(budget_max>=0),
  add column retention_due date,
  add column legal_hold boolean not null default false,
  add check(budget_min is null or budget_max is null or budget_min<=budget_max);
grant update(customer_type,preferred_location,budget_min,budget_max) on public.customers to authenticated;
create index crm_customer_email on public.customers(lower(trim(email))) where email is not null;
create index crm_customer_phone on public.customers((regexp_replace(phone,'[^0-9+]','','g'))) where phone is not null;

create table public.crm_referrals (
  id uuid primary key default gen_random_uuid(), label text not null unique check(length(label) between 1 and 120),
  evidence text not null check(length(evidence) between 1 and 160), active boolean not null default true,
  verified_by uuid not null references public.profiles(id), verified_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.leads
  add column stage public.crm_stage not null default 'new',
  add column intake_channel text not null default 'manual'
    check(intake_channel in ('contact','inquiry','viewing','consultation','owner','manual','external')),
  add column referral_id uuid references public.crm_referrals(id),
  add check((intake_channel='external') = (referral_id is not null));
-- Historic closed records have an unknown outcome. Leave that classification explicit.
update public.leads set stage='contacted' where state='open';
alter table public.leads add column legacy_outcome_unknown boolean not null default false;
update public.leads set legacy_outcome_unknown=true where state='closed';
revoke update(state) on public.leads from authenticated;
create index crm_lead_stage on public.leads(stage,created_at desc);
create index crm_lead_channel on public.leads(intake_channel,created_at desc);
create index crm_lead_referral on public.leads(referral_id);

create table public.crm_followups (
  id uuid primary key default gen_random_uuid(), customer_id uuid not null references public.customers(id),
  due_at timestamptz not null, label text not null check(length(label) between 1 and 200),
  finished_at timestamptz, created_by uuid default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index crm_followups_due on public.crm_followups(customer_id,due_at) where finished_at is null;

create table app_private.crm_notices (
  version text primary key check(version ~ '^[A-Za-z0-9._-]{1,64}$'),
  notice text not null check(length(notice) between 1 and 20000),
  marketing_label text check(length(marketing_label) between 1 and 500),
  marketing_text text check(length(marketing_text) between 1 and 12000),
  approved_at timestamptz not null, active boolean not null default false,
  check((marketing_label is null)=(marketing_text is null))
);
create unique index crm_single_active_notice on app_private.crm_notices(active) where active;
create table app_private.crm_intake_key (
  singleton boolean primary key check(singleton),
  secret text not null check(length(secret) between 32 and 512)
);
create table app_private.crm_intake_limits(
  bucket text primary key, window_at timestamptz not null, hits int not null
);
create index crm_limit_expiration on app_private.crm_intake_limits(window_at);
create table app_private.crm_intake_nonces(nonce uuid primary key, received_at timestamptz not null default now());
create index crm_nonce_expiration on app_private.crm_intake_nonces(received_at);

create table public.crm_permissions(
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id), lead_id uuid not null references public.leads(id),
  notice_version text not null references app_private.crm_notices(version),
  marketing_opt_in boolean not null default false,
  marketing_withdrawn_at timestamptz,
  check(marketing_withdrawn_at is null or marketing_opt_in),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(lead_id)
);
create index crm_permissions_customer on public.crm_permissions(customer_id);
do $$
declare name text;
begin
  foreach name in array array['crm_referrals','crm_followups','crm_permissions'] loop
    execute format('alter table public.%I enable row level security',name);
    execute format('revoke all on public.%I from public,anon,authenticated,service_role',name);
    execute format('grant select on public.%I to authenticated',name);
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function app_private.audit()',name);
    execute format('create trigger touch before update on public.%I for each row execute function app_private.touch()',name);
  end loop;
  foreach name in array array['crm_notices','crm_intake_key','crm_intake_limits','crm_intake_nonces'] loop
    execute format('alter table app_private.%I enable row level security',name);
    execute format('revoke all on app_private.%I from public,anon,authenticated,service_role',name);
  end loop;
end $$;
create policy crm_referral_read on public.crm_referrals for select to authenticated
  using ((select app_private.admin()) or ((select app_private.role())='consultant' and active));
create policy crm_followups_read on public.crm_followups for select to authenticated using(app_private.can_access_customer(customer_id));
create policy crm_permissions_read on public.crm_permissions for select to authenticated using(app_private.can_access_customer(customer_id));

create function app_private.protect_crm_notice() returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='DELETE' then raise exception 'notice versions are immutable' using errcode='23514'; end if;
  if (old.version,old.notice,old.marketing_label,old.marketing_text,old.approved_at)
     is distinct from (new.version,new.notice,new.marketing_label,new.marketing_text,new.approved_at)
  then raise exception 'notice versions are immutable' using errcode='23514'; end if;
  return new;
end $$;
create trigger protect_crm_notice before update or delete on app_private.crm_notices for each row execute function app_private.protect_crm_notice();

create function public.crm_public_notice() returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_strip_nulls(jsonb_build_object('version',version,'notice',notice,'marketingLabel',marketing_label,'marketingText',marketing_text))
  from app_private.crm_notices where active and approved_at<=statement_timestamp()
  and exists(select 1 from app_private.crm_intake_key)
$$;

create function app_private.crm_take_quota(target text, maximum int) returns boolean
language plpgsql security definer set search_path='' as $$
declare tally int;
begin
  insert into app_private.crm_intake_limits as limits values(target,now(),1)
  on conflict(bucket) do update set
   hits=case when limits.window_at <= now()-interval '15 minutes' then 1 else least(limits.hits+1,maximum+1) end,
   window_at=case when limits.window_at <= now()-interval '15 minutes' then now() else limits.window_at end
  returning hits into tally;
  return tally<=maximum;
end $$;

create function public.crm_submit_public(p_payload text,p_signature text) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  secret_value text; payload jsonb; policy_row app_private.crm_notices%rowtype; target uuid; result_id uuid;
  property_key uuid; target_matches uuid[]; lead_type public.lead_kind; channel text;
  email_value text; phone_value text; contact_name text; note text; proof bytea;
begin
  if p_payload is null or octet_length(p_payload)>12000 or p_signature is null or p_signature !~ '^[a-f0-9]{64}$' then return null; end if;
  select secret into secret_value from app_private.crm_intake_key where singleton;
  if not found then return null; end if;
  proof := extensions.hmac(convert_to(p_payload,'UTF8'),convert_to(secret_value,'UTF8'),'sha256');
  if extensions.digest(proof,'sha256') is distinct from extensions.digest(decode(p_signature,'hex'),'sha256') then return null; end if;
  payload := p_payload::jsonb;
  if abs(extract(epoch from statement_timestamp())-(payload->>'at')::bigint)>120
    or payload->>'nonce' is null or payload->>'bucket' is null or payload->>'bucket' !~ '^[a-f0-9]{64}$'
    or payload->>'at' is null then return null; end if;

  select * into policy_row from app_private.crm_notices
    where active and version=payload->>'version' and approved_at<=statement_timestamp();
  if not found or (coalesce((payload->>'marketing')::boolean,false) and policy_row.marketing_text is null) then return null; end if;

  channel := payload->>'channel';
  lead_type := case channel when 'contact' then 'service' when 'inquiry' then 'property_information'
    when 'viewing' then 'viewing' when 'consultation' then 'consultation' when 'owner' then 'property_owner' end;
  if lead_type is null then return null; end if;
  if channel in ('inquiry','viewing') then
    select id into property_key from app_private.public_properties where slug=payload->>'property' and status in ('published','reserved');
    if not found then return null; end if;
  elsif payload->>'property' is not null then return null;
  end if;

  email_value := nullif(lower(trim(payload->>'email')),'');
  phone_value := nullif(trim(payload->>'phone'),'');
  contact_name := trim(payload->>'name');
  note := trim(payload->>'message');
  if (email_value is null and phone_value is null) or length(email_value)>254 or
    (email_value is not null and email_value !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')
    or (phone_value is not null and phone_value !~ '^\+[1-9][0-9]{7,14}$')
    or coalesce(length(contact_name),0) not between 2 and 120 or coalesce(length(note),0) not between 4 and 1600 then return null; end if;

  delete from app_private.crm_intake_nonces where received_at < now()-interval '10 minutes';
  delete from app_private.crm_intake_limits where window_at < now()-interval '1 day';
  insert into app_private.crm_intake_nonces(nonce) values((payload->>'nonce')::uuid) on conflict do nothing;
  if not found then return null; end if;
  if not app_private.crm_take_quota('edge:'||left(payload->>'bucket',5),8) then return null; end if;
  if email_value is not null and not app_private.crm_take_quota('email:'||left(encode(extensions.hmac(email_value,secret_value,'sha256'),'hex'),5),4) then return null; end if;
  if phone_value is not null and not app_private.crm_take_quota('phone:'||left(encode(extensions.hmac(phone_value,secret_value,'sha256'),'hex'),5),4) then return null; end if;

  -- Keep anonymous submissions in the unassigned inbox. Reuse only matching, unassigned contacts.
  perform pg_advisory_xact_lock(hashtextextended(identity,901))
  from unnest(array[case when email_value is not null then 'email:'||email_value end,case when phone_value is not null then 'phone:'||phone_value end]) identity
  where identity is not null order by identity;
  select array_agg(id) into target_matches from (
    select id from public.customers where assigned_to is null and
    ((email_value is not null and lower(trim(email))=email_value) or (phone_value is not null and regexp_replace(phone,'[^0-9+]','','g')=phone_value))
    and (email_value is null or email is null or lower(trim(email))=email_value)
    and (phone_value is null or phone is null or regexp_replace(phone,'[^0-9+]','','g')=phone_value)
    limit 2
  ) matches;
  if cardinality(target_matches)=1 then target := target_matches[1]; end if;
  if target is null then
    insert into public.customers(name,email,phone) values(contact_name,email_value,phone_value) returning id into target;
  end if;
  insert into public.leads(customer_id,property_id,kind,message,source,intake_channel)
  values(target,property_key,lead_type,note,'website',channel) returning id into result_id;
  insert into public.crm_permissions(customer_id,lead_id,notice_version,marketing_opt_in)
  values(target,result_id,policy_row.version,coalesce((payload->>'marketing')::boolean,false));
  return result_id;
end $$;

create function public.crm_move_lead(p_id uuid,p_stage public.crm_stage) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if p_stage is null then return false; end if;
  update public.leads set stage=p_stage,legacy_outcome_unknown=false,
    state=case when p_stage='new' then 'new' when p_stage in ('completed','lost') then 'closed' else 'open' end
    where id=p_id and app_private.can_access_customer(customer_id);
  return found;
end $$;

create function app_private.guard_crm_appointment() returns trigger
language plpgsql security definer set search_path='' as $$
declare consultant uuid;
begin
  if new.state <> 'scheduled' then return new; end if;
  select c.assigned_to into consultant from public.leads l join public.customers c on c.id=l.customer_id
    where l.id=new.lead_id for share of c;
  if not found or consultant is null then raise exception 'appointment requires assignee' using errcode='23514'; end if;
  perform pg_advisory_xact_lock(hashtextextended(consultant::text,902));
  if exists(select 1 from public.appointments a join public.leads l on l.id=a.lead_id
     join public.customers c on c.id=l.customer_id where c.assigned_to=consultant and a.state='scheduled'
       and a.id<>new.id and a.starts_at<new.ends_at and a.ends_at>new.starts_at)
  then raise exception 'appointment overlap' using errcode='23514'; end if;
  return new;
end $$;
revoke execute on function app_private.guard_crm_appointment() from public,anon,authenticated,service_role;
create trigger guard_crm_appointment before insert or update of starts_at,ends_at,state on public.appointments
for each row execute function app_private.guard_crm_appointment();
create index crm_scheduled_time on public.appointments(starts_at,ends_at) where state='scheduled';

create function public.crm_schedule(p_lead uuid,p_start timestamptz,p_end timestamptz) returns boolean
language plpgsql security definer set search_path='' as $$
declare stage_now public.crm_stage;
begin
  if p_start is null or p_end is null or p_end<=p_start or p_end-p_start>interval '12 hours' then return false; end if;
  select stage into stage_now from public.leads where id=p_lead and app_private.can_access_customer(customer_id) for update;
  if not found or stage_now in ('completed','lost') then return false; end if;
  insert into public.appointments(lead_id,starts_at,ends_at) values(p_lead,p_start,p_end);
  if stage_now<'appointment' then perform public.crm_move_lead(p_lead,'appointment'); end if;
  return true;
end $$;

create function public.crm_followup(p_customer uuid,p_label text,p_due timestamptz) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not app_private.can_access_customer(p_customer) or p_due is null or coalesce(length(trim(p_label)),0) not between 1 and 200 then return false; end if;
  insert into public.crm_followups(customer_id,label,due_at) values(p_customer,trim(p_label),p_due);
  return true;
end $$;

create function public.crm_finish_followup(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  update public.crm_followups set finished_at=statement_timestamp()
  where id=p_id and finished_at is null and app_private.can_access_customer(customer_id);
  return found;
end $$;

create function public.crm_verify_referral(p_label text,p_evidence text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not app_private.admin() or coalesce(length(trim(p_label)),0) not between 1 and 120
    or coalesce(length(trim(p_evidence)),0) not between 1 and 160 then return false; end if;
  insert into public.crm_referrals(label,evidence,verified_by) values(trim(p_label),trim(p_evidence),auth.uid());
  return true;
end $$;

create function public.crm_add_lead(p_customer uuid,p_kind public.lead_kind,p_property uuid default null,
  p_message text default null,p_referral uuid default null) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not app_private.can_access_customer(p_customer) or (p_property is not null and not app_private.can_read_property(p_property))
    or (p_referral is not null and not exists(select 1 from public.crm_referrals where id=p_referral and active)) then return false; end if;
  insert into public.leads(customer_id,property_id,kind,message,source,intake_channel,referral_id)
  values(p_customer,p_property,p_kind,p_message,case when p_referral is null then 'unspecified' else 'referral' end,
    case when p_referral is null then 'manual' else 'external' end,p_referral);
  return true;
end $$;

create function public.crm_set_retention(p_id uuid,p_due date,p_hold boolean) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not app_private.admin() or p_hold is null then return false; end if;
  update public.customers set retention_due=p_due,legal_hold=p_hold where id=p_id;
  return found;
end $$;

create function public.crm_erase_customer(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if app_private.role() is distinct from 'super_admin' then return false; end if;
  perform 1 from public.customers where id=p_id and not legal_hold and retention_due<=
    (statement_timestamp() at time zone 'Europe/Istanbul')::date for update;
  if not found then return false; end if;
  delete from public.crm_permissions where customer_id=p_id;
  delete from public.crm_followups where customer_id=p_id;
  delete from public.customer_activities where customer_id=p_id;
  delete from public.appointments where lead_id in(select id from public.leads where customer_id=p_id);
  delete from public.leads where customer_id=p_id;
  delete from public.customers where id=p_id;
  return true;
end $$;

create function public.crm_export_customers() returns jsonb
language plpgsql security definer set search_path='' as $$
declare payload jsonb;
begin
  if not app_private.admin() then return null; end if;
  if (select count(*) from (select id from public.customers limit 10001) bounded)>10000 then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('name',name,'phone',phone,'email',email,'type',customer_type) order by created_at,id),'[]'::jsonb)
  into payload from public.customers;
  insert into public.audit_logs(actor_id,entity,entity_id,operation) values(auth.uid(),'crm_csv_export',gen_random_uuid(),'INSERT');
  return payload;
end $$;

create function public.crm_withdraw_marketing(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not app_private.can_access_customer(p_id) then return false; end if;
  update public.crm_permissions set marketing_withdrawn_at=statement_timestamp()
  where customer_id=p_id and marketing_opt_in and marketing_withdrawn_at is null;
  return found;
end $$;
revoke execute on function public.crm_withdraw_marketing(uuid) from public,anon,authenticated,service_role;
grant execute on function public.crm_withdraw_marketing(uuid) to authenticated;

create function public.crm_lead_page(p_stage public.crm_stage default null,p_channel text default null,
  p_assignee uuid default null,p_unassigned boolean default false,p_customer uuid default null,
  p_limit int default 20,p_offset int default 0) returns jsonb
language sql stable security invoker set search_path='' as $$
  with candidates as materialized (
    select l.id,l.customer_id,l.property_id,l.stage,l.kind,l.intake_channel,l.created_at,
      l.legacy_outcome_unknown,c.name,c.assigned_to
    from public.leads l join public.customers c on c.id=l.customer_id
    where (p_stage is null or (l.stage=p_stage and not l.legacy_outcome_unknown))
      and (p_channel is null or l.intake_channel=p_channel)
      and (p_customer is null or l.customer_id=p_customer)
      and (p_assignee is null or c.assigned_to=p_assignee)
      and (not p_unassigned or c.assigned_to is null)
  ), visible as (
    select * from candidates order by created_at desc,id limit greatest(1,least(p_limit,40)) offset greatest(p_offset,0)
  )
  select jsonb_build_object('count',(select count(*) from candidates),
    'rows',coalesce((select jsonb_agg(to_jsonb(visible) order by created_at desc,id) from visible),'[]'::jsonb))
$$;
revoke execute on function public.crm_lead_page(public.crm_stage,text,uuid,boolean,uuid,int,int) from public,anon,authenticated,service_role;
grant execute on function public.crm_lead_page(public.crm_stage,text,uuid,boolean,uuid,int,int) to authenticated;

create function public.crm_duplicate_candidates(p_id uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
  with source as (
    select id,email,phone from public.customers where id=p_id
  ), matches as (
    select c.id,c.name from public.customers c join source s on c.id<>s.id
      and ((s.email is not null and lower(trim(c.email))=lower(trim(s.email)))
        or (s.phone is not null and regexp_replace(c.phone,'[^0-9+]','','g')=regexp_replace(s.phone,'[^0-9+]','','g')))
    order by c.id limit 12
  ) select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name)),'[]'::jsonb) from matches
$$;
revoke execute on function public.crm_duplicate_candidates(uuid) from public,anon,authenticated,service_role;
grant execute on function public.crm_duplicate_candidates(uuid) to authenticated;

revoke execute on function app_private.protect_crm_notice(),app_private.crm_take_quota(text,int) from public,anon,authenticated,service_role;
revoke execute on function public.crm_public_notice(),public.crm_submit_public(text,text),
 public.crm_move_lead(uuid,public.crm_stage),public.crm_schedule(uuid,timestamptz,timestamptz),
 public.crm_followup(uuid,text,timestamptz),public.crm_finish_followup(uuid),public.crm_verify_referral(text,text),
 public.crm_add_lead(uuid,public.lead_kind,uuid,text,uuid),public.crm_set_retention(uuid,date,boolean),
 public.crm_erase_customer(uuid),public.crm_export_customers() from public,anon,authenticated,service_role;
grant execute on function public.crm_public_notice(),public.crm_submit_public(text,text) to anon,authenticated;
grant execute on function public.crm_move_lead(uuid,public.crm_stage),public.crm_schedule(uuid,timestamptz,timestamptz),
 public.crm_followup(uuid,text,timestamptz),public.crm_finish_followup(uuid),public.crm_verify_referral(text,text),
 public.crm_add_lead(uuid,public.lead_kind,uuid,text,uuid),public.crm_set_retention(uuid,date,boolean),
 public.crm_erase_customer(uuid),public.crm_export_customers() to authenticated;
commit;
