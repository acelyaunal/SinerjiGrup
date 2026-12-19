begin;
-- A deployment may only replace this gate after a trusted official integration is implemented.
create function app_private.official_publication_ready() returns boolean
language sql stable set search_path='' as $$ select false $$;
revoke execute on function app_private.official_publication_ready() from public,anon,authenticated;
create function app_private.guard_property_publication() returns trigger language plpgsql
security definer set search_path='' as $$
begin
  if new.status='published' and (tg_op='INSERT' or old.status is distinct from new.status)
    and not app_private.official_publication_ready() then
    raise exception 'official publication verification missing' using errcode='23514';
  end if;
  return new;
end $$;
revoke execute on function app_private.guard_property_publication() from public,anon,authenticated;
create trigger official_publication_guard before insert or update of status on public.properties
for each row execute function app_private.guard_property_publication();

create or replace view app_private.public_properties as
select p.*, t.name as category, d.name as district, coalesce(n.name,'') as neighborhood
from public.properties p
join public.property_types t on t.id=p.type_id join public.districts d on d.id=p.district_id
join public.cities ci on ci.id=d.city_id and ci.slug='sinop'
left join public.neighborhoods n on n.id=p.neighborhood_id
where app_private.official_publication_ready() and p.status in ('published','reserved','sold','rented') and not p.is_demo
and p.approved_at <= statement_timestamp() and p.published_at <= statement_timestamp() and app_private.has_authorization(p.id);

alter table public.articles drop constraint articles_kind_check;
alter table public.articles add constraint articles_kind_check
  check(kind in ('article','regional_guide','market_report','service','homepage','team'));
alter table public.articles add constraint private_editorial_drafts
  check(kind in ('article','regional_guide','market_report') or status<>'published');

alter table public.leads add column source text not null default 'unspecified'
  check (source in ('unspecified','website','social','referral','phone','office','other'));
grant insert(source),update(source) on public.leads to authenticated;

create table public.property_price_history (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id),
  actor_id uuid references public.profiles(id) on delete set null,
  previous_price numeric(14,2) not null, next_price numeric(14,2) not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index price_history_recent on public.property_price_history(property_id,created_at desc);
alter table public.property_price_history enable row level security;
revoke all on public.property_price_history from public,anon,authenticated,service_role;
grant select on public.property_price_history to authenticated;
create policy price_history_read on public.property_price_history for select to authenticated using (app_private.can_read_property(property_id));
create function app_private.record_price_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.property_price_history(property_id,actor_id,previous_price,next_price) values(new.id,auth.uid(),old.price,new.price);
  return null;
end $$;
revoke execute on function app_private.record_price_change() from public,anon,authenticated;
create trigger record_price_change after update of price on public.properties for each row
when(old.price is distinct from new.price) execute function app_private.record_price_change();

create function public.move_property_image(p_id uuid,p_direction int) returns void
language plpgsql security definer set search_path='' as $$
declare current_image public.property_images%rowtype; neighbor public.property_images%rowtype; target uuid;
begin
  if p_direction is null or p_direction not in (-1,1) then raise exception 'invalid direction' using errcode='22023'; end if;
  select property_id into target from public.property_images where id=p_id;
  perform 1 from public.properties where id=target and status='draft' and app_private.can_edit_property(id) for update;
  if not found then raise exception 'forbidden' using errcode='42501'; end if;
  select * into current_image from public.property_images where id=p_id and purpose='gallery';
  if not found then return; end if;
  select * into neighbor from public.property_images where property_id=target and purpose='gallery'
    and (position-current_image.position)*p_direction>0
    order by abs(position-current_image.position) limit 1;
  if not found then return; end if;
  update public.property_images set position=(select max(position)+1 from public.property_images where property_id=target and purpose='gallery') where id=p_id;
  update public.property_images set position=current_image.position where id=neighbor.id;
  update public.property_images set position=neighbor.position where id=p_id;
end $$;

create table app_private.admin_login_limits (
  bucket text primary key, started_at timestamptz not null, hits int not null
);
alter table app_private.admin_login_limits enable row level security;
create function public.consume_admin_login(p_bucket text) returns boolean language plpgsql
security definer set search_path='' as $$
declare hits_now int;
begin
  if p_bucket is null or p_bucket !~ '^[a-f0-9]{64}$' then return false; end if;
  delete from app_private.admin_login_limits where started_at<now()-interval '1 day';
  insert into app_private.admin_login_limits as l values(left(p_bucket,4),now(),1)
  on conflict (bucket) do update set
    hits=case when l.started_at<now()-interval '15 minutes' then 1 else least(l.hits+1,7) end,
    started_at=case when l.started_at<now()-interval '15 minutes' then now() else l.started_at end
  returning hits into hits_now;
  return hits_now<=6;
end $$;
revoke execute on function public.move_property_image(uuid,int),public.consume_admin_login(text) from public,anon,authenticated;
grant execute on function public.move_property_image(uuid,int) to authenticated;
grant execute on function public.consume_admin_login(text) to anon,authenticated;
create index admin_login_expiration on app_private.admin_login_limits(started_at);
commit;
