begin;
alter table public.articles
  add column editorial jsonb not null default '{}'::jsonb check(jsonb_typeof(editorial)='object' and octet_length(editorial::text)<=100000),
  add column neighborhood_id uuid,
  add column reviewed_at timestamptz,
  add column reviewed_by uuid references public.profiles(id),
  add column review_reference text check(length(review_reference)<=240),
  add foreign key(neighborhood_id,district_id) references public.neighborhoods(id,district_id),
  add check(neighborhood_id is null or district_id is not null);
grant update(editorial,neighborhood_id) on public.articles to authenticated;
grant insert(editorial,neighborhood_id) on public.articles to authenticated;

insert into public.neighborhoods(district_id,name,slug)
select d.id,n.name,n.slug from public.districts d join public.cities c on c.id=d.city_id
cross join(values('Ada','ada'),('Gelincik','gelincik')) n(name,slug)
where c.slug='sinop' and d.slug='merkez' on conflict(district_id,slug) do nothing;

create table public.insights_coverage(
  id uuid primary key default gen_random_uuid(),
  district_id uuid not null references public.districts(id),
  neighborhood_id uuid,
  approved_by uuid not null references public.profiles(id), approval_reference text not null check(length(trim(approval_reference)) between 4 and 240),
  active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(neighborhood_id,district_id) references public.neighborhoods(id,district_id),
  unique nulls not distinct(district_id,neighborhood_id)
);
alter table public.insights_coverage enable row level security;
revoke all on public.insights_coverage from public,anon,authenticated,service_role;
grant select on public.insights_coverage to authenticated;
create policy coverage_staff on public.insights_coverage for select to authenticated using((select app_private.editor()));
create trigger coverage_touch before update on public.insights_coverage for each row execute function app_private.touch();
create trigger coverage_audit after insert or update or delete on public.insights_coverage for each row execute function app_private.audit();

create unique index insights_regional_district on public.articles(district_id) where kind='regional_guide' and neighborhood_id is null and district_id is not null;
create unique index insights_regional_neighborhood on public.articles(neighborhood_id) where kind='regional_guide' and neighborhood_id is not null;

-- Existing editorial content has no recorded review in this schema.
update public.articles set status='draft',published_at=null where status='published' and kind in ('article','regional_guide','market_report');

create function app_private.invalidate_editorial_review() returns trigger language plpgsql set search_path='' as $$
begin
  if (old.title,old.slug,old.body,old.kind,old.editorial,old.category_id,old.district_id,old.neighborhood_id)
     is distinct from (new.title,new.slug,new.body,new.kind,new.editorial,new.category_id,new.district_id,new.neighborhood_id)
  then
    new.status='draft'; new.published_at=null; new.reviewed_at=null; new.reviewed_by=null; new.review_reference=null;
  end if;
  return new;
end $$;
revoke execute on function app_private.invalidate_editorial_review() from public,anon,authenticated,service_role;
create trigger invalidate_editorial_review before update on public.articles for each row execute function app_private.invalidate_editorial_review();

create function app_private.insights_district_covered(p_district uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.insights_coverage c where c.district_id=p_district and c.neighborhood_id is null and c.active)
$$;
create function app_private.insights_covered(p_district uuid,p_neighborhood uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select app_private.insights_district_covered(p_district) and (p_neighborhood is null or exists(
    select 1 from public.insights_coverage c
    where c.district_id=p_district and c.neighborhood_id=p_neighborhood and c.active
  ))
$$;
revoke execute on function app_private.insights_covered(uuid,uuid),app_private.insights_district_covered(uuid) from public,anon,authenticated,service_role;

create function public.insights_set_coverage(p_district uuid,p_neighborhood uuid,p_reference text,p_active boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if not app_private.admin() or p_active is null or coalesce(length(trim(p_reference)),0) not between 4 and 240 then return false; end if;
  if not exists(select 1 from public.districts d join public.cities c on c.id=d.city_id where d.id=p_district and c.slug='sinop'
    and d.slug in ('merkez','gerze','boyabat','ayancik','turkeli','erfelek','dikmen','duragan','sarayduzu')) then return false; end if;
  if p_neighborhood is not null and not exists(select 1 from public.neighborhoods n where n.id=p_neighborhood and n.district_id=p_district) then return false; end if;
  insert into public.insights_coverage(district_id,neighborhood_id,approved_by,approval_reference,active)
    values(p_district,p_neighborhood,auth.uid(),trim(p_reference),p_active)
  on conflict(district_id,neighborhood_id) do update set approved_by=excluded.approved_by,
    approval_reference=excluded.approval_reference,active=excluded.active;
  return true;
end $$;

create or replace function public.publish_article(p_id uuid,p_publish boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not app_private.admin() then raise exception 'forbidden' using errcode='42501'; end if;
  if p_publish is distinct from false then raise exception 'use editorial review' using errcode='23514'; end if;
  update public.articles set status='archived',published_at=null,reviewed_at=null,reviewed_by=null,review_reference=null where id=p_id;
end $$;

create function public.insights_publish(p_id uuid,p_expected timestamptz,p_reference text)
returns boolean language plpgsql security definer set search_path='' as $$
declare doc public.articles%rowtype; e jsonb; market jsonb; item jsonb;
begin
  if not app_private.admin() or coalesce(length(trim(p_reference)),0) not between 4 and 240 then return false; end if;
  select * into doc from public.articles where id=p_id and updated_at=p_expected and status='draft' for update;
  if not found or doc.kind not in ('article','regional_guide','market_report') then return false; end if;
  e := doc.editorial;
  if coalesce(length(trim(e->>'summary')),0)<20
    or coalesce(length(trim(e->>'author')),0)<3 or coalesce(length(trim(e->>'expertise')),0)<8
    or coalesce(length(trim(e->>'expertiseEvidence')),0)<4
    or jsonb_typeof(e->'sources') is distinct from 'array'
    or jsonb_typeof(e->'sections') is distinct from 'array'
    or jsonb_array_length(e->'sources')<1 or jsonb_array_length(e->'sections')<2 then return false; end if;
  for item in select value from jsonb_array_elements(e->'sources') loop
    if coalesce(item->>'href','') !~ '^https://' or coalesce(length(trim(item->>'label')),0)<3 then return false; end if;
  end loop;
  for item in select value from jsonb_array_elements(e->'sections') loop
    if coalesce(length(trim(item->>'heading')),0)<3 or coalesce(length(trim(item->>'body')),0)<35 then return false; end if;
  end loop;

  if doc.kind='regional_guide' then
    if not app_private.insights_covered(doc.district_id,doc.neighborhood_id)
      or not coalesce((coalesce(e->>'photo','') in ('sinop-merkez','sinop-inceburun') or
        (jsonb_typeof(e->'photo')='object' and e->'photo'->>'url' ~ '^https://' and e->'photo'->>'source' ~ '^https://'
          and e->'photo'->>'license' ~ '^https://' and length(e->'photo'->>'alt')>=12 and length(e->'photo'->>'credit')>=3)),false)
      or coalesce(length(trim(e->>'commentary')),0)<35
      or jsonb_typeof(e->'faq') is distinct from 'array' or jsonb_array_length(e->'faq')<1
      or not (array(select value->>'key' from jsonb_array_elements(e->'sections')) @>
        array['overview','location','housing','transport','daily','amenities','considerations'])
    then return false; end if;
    if doc.neighborhood_id is not null and not exists(
      select 1 from public.articles p where p.kind='regional_guide' and p.district_id=doc.district_id
        and p.neighborhood_id is null and p.status='published' and p.reviewed_at is not null
    ) then return false; end if;
  end if;
  if doc.kind='market_report' then
    market:=e->'market';
    if (market ? 'median' and (jsonb_typeof(market->'median')<>'number' or (market->>'median')::numeric<=0))
      or (market ? 'average' and (jsonb_typeof(market->'average')<>'number' or (market->>'average')::numeric<=0))
      or (market ? 'pricePerM2' and (jsonb_typeof(market->'pricePerM2')<>'number' or (market->>'pricePerM2')::numeric<=0))
      then return false; end if;
    if coalesce(market->>'basis','')='index' and
      (coalesce(market->>'unit','')<>'Endeks' or market ? 'median' or market ? 'average' or market ? 'pricePerM2')
      then return false; end if;
    if jsonb_typeof(market) is distinct from 'object'
      or coalesce(market->>'basis','') not in ('asking','transactions','index')
      or coalesce(length(trim(market->>'period')),0)<4
      or coalesce(length(trim(market->>'methodology')),0)<40
      or coalesce(length(trim(market->>'limitations')),0)<35
      or coalesce(length(trim(e->>'commentary')),0)<35
      or (market->>'basis'<>'index' and coalesce(market->>'sampleSize','') !~ '^[1-9][0-9]{0,8}$')
      or (not (market ? 'median' or market ? 'average' or market ? 'pricePerM2') and
        not coalesce(jsonb_typeof(market->'series')='array' and jsonb_array_length(market->'series')>0,false))
    then return false; end if;
  end if;
  update public.articles set status='published', published_at=statement_timestamp(), reviewed_at=statement_timestamp(),
    reviewed_by=auth.uid(),review_reference=trim(p_reference) where id=doc.id;
  return true;
end $$;

revoke select (slug,title,body,kind,published_at) on public.articles from anon;
drop policy articles_public on public.articles;

create view app_private.insights_public as
select a.id,a.kind,a.slug,a.title,a.published_at,a.updated_at,a.reviewed_at,d.slug district,n.slug neighborhood,n.name neighborhood_name,
  jsonb_strip_nulls(jsonb_build_object(
    'summary',a.editorial->'summary','author',a.editorial->'author','expertise',a.editorial->'expertise',
    'photo',case when jsonb_typeof(a.editorial->'photo')='object' then
      jsonb_build_object('url',a.editorial->'photo'->'url','alt',a.editorial->'photo'->'alt',
        'credit',a.editorial->'photo'->'credit','source',a.editorial->'photo'->'source',
        'license',a.editorial->'photo'->'license','width',a.editorial->'photo'->'width','height',a.editorial->'photo'->'height')
      else a.editorial->'photo' end,'commentary',a.editorial->'commentary',
    'faq',(select jsonb_agg(jsonb_build_object('question',f.value->'question','answer',f.value->'answer') order by f.position)
      from jsonb_array_elements(case when jsonb_typeof(a.editorial->'faq')='array' then a.editorial->'faq' else '[]' end) with ordinality f(value,position)),
    'sources',(select jsonb_agg(jsonb_build_object('label',s.value->'label','href',s.value->'href') order by s.position)
      from jsonb_array_elements(a.editorial->'sources') with ordinality s(value,position)),
    'sections',(select jsonb_agg(jsonb_build_object('key',s.value->'key','heading',s.value->'heading','body',s.value->'body') order by s.position)
      from jsonb_array_elements(a.editorial->'sections') with ordinality s(value,position)),
    'market',case when jsonb_typeof(a.editorial->'market')='object' then jsonb_build_object(
      'basis',a.editorial->'market'->'basis','period',a.editorial->'market'->'period',
      'sampleSize',a.editorial->'market'->'sampleSize','methodology',a.editorial->'market'->'methodology',
      'limitations',a.editorial->'market'->'limitations','median',a.editorial->'market'->'median',
      'average',a.editorial->'market'->'average','pricePerM2',a.editorial->'market'->'pricePerM2','unit',a.editorial->'market'->'unit',
      'series',(select jsonb_agg(jsonb_build_object('period',p.value->'period','value',p.value->'value') order by p.position)
        from jsonb_array_elements(case when jsonb_typeof(a.editorial->'market'->'series')='array' then a.editorial->'market'->'series' else '[]' end) with ordinality p(value,position)),
      'breakdown',(select jsonb_agg(jsonb_build_object('type',b.value->'type','count',b.value->'count','median',b.value->'median') order by b.position)
        from jsonb_array_elements(case when jsonb_typeof(a.editorial->'market'->'breakdown')='array' then a.editorial->'market'->'breakdown' else '[]' end) with ordinality b(value,position))
    ) end
  )) as editorial
from public.articles a
left join public.districts d on d.id=a.district_id
left join public.neighborhoods n on n.id=a.neighborhood_id
where a.kind in ('article','regional_guide','market_report') and a.status='published'
 and a.reviewed_at is not null and a.reviewed_by is not null and a.published_at<=statement_timestamp()
 and (a.kind<>'regional_guide' or (app_private.insights_covered(a.district_id,a.neighborhood_id)
    and (a.neighborhood_id is null or exists (
      select 1 from public.articles p where p.kind='regional_guide' and p.district_id=a.district_id
        and p.neighborhood_id is null and p.status='published' and p.reviewed_at is not null and p.published_at<=statement_timestamp()
    ))));
revoke all on app_private.insights_public from public,anon,authenticated,service_role;

create function public.insights_read(p_kind text default null,p_slug text default null,p_district text default null,
  p_neighborhood text default null,p_district_only boolean default false,p_limit int default 24) returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(to_jsonb(entries)-'id' order by entries.published_at desc,entries.slug),'[]'::jsonb)
  from (
    select * from app_private.insights_public where (p_kind is null or kind=p_kind) and (p_slug is null or slug=p_slug)
      and (p_district is null or district=p_district) and (p_neighborhood is null or neighborhood=p_neighborhood)
      and (not p_district_only or neighborhood is null)
    order by published_at desc,slug limit greatest(1,least(40,coalesce(p_limit,24)))
  ) entries
$$;
revoke execute on function public.insights_set_coverage(uuid,uuid,text,boolean),public.insights_publish(uuid,timestamptz,text),
 public.insights_read(text,text,text,text,boolean,int) from public,anon,authenticated,service_role;
grant execute on function public.insights_set_coverage(uuid,uuid,text,boolean),public.insights_publish(uuid,timestamptz,text) to authenticated;
grant execute on function public.insights_read(text,text,text,text,boolean,int) to anon,authenticated;
commit;
