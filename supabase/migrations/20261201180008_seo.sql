begin;
create view app_private.seo_catalog as
select '/portfoy/'||p.slug as path,
       greatest(p.updated_at,metadata.updated_at,media.changed_at,features.changed_at) as updated_at,p.status in ('published','reserved') as indexable,
       p.deal::text as deal,p.kind::text as kind,p.id as property_id,null::uuid as article_id
from app_private.public_properties p
left join public.seo_metadata metadata on metadata.property_id=p.id
left join lateral (
  select max(greatest(i.updated_at,m.updated_at)) as changed_at
  from public.property_images i join public.media m on m.id=i.media_id
  where i.property_id=p.id and m.public_path is not null and m.reviewed_at <= statement_timestamp()
    and starts_with(m.public_path,'/public/properties/'||p.id::text||'/')
) media on true
left join lateral (select max(f.updated_at) as changed_at from public.property_features f where f.property_id=p.id) features on true
union all
select case a.kind when 'article' then '/rehber/'||a.slug when 'market_report' then '/piyasa-analizleri/'||a.slug
       else '/bolgeler/'||a.district||coalesce('/'||a.neighborhood,'') end,
       greatest(a.updated_at,m.updated_at),true,null,a.kind,null,a.id
from app_private.insights_public a left join public.seo_metadata m on m.article_id=a.id;
revoke all on app_private.seo_catalog from public,anon,authenticated,service_role;

create function public.seo_catalog_page(p_after text default '') returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(to_jsonb(s) order by path collate "C"),'[]'::jsonb)
  from (select path,updated_at,deal,kind from app_private.seo_catalog
    where indexable and path collate "C" > coalesce(p_after,'') collate "C"
    order by path collate "C" limit 1000) s
$$;

create function public.seo_page(p_path text) returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object('updatedAt',s.updated_at,'title',m.title,'description',m.description)
  from app_private.seo_catalog s
  left join public.seo_metadata m on m.property_id=s.property_id or m.article_id=s.article_id
  where s.path=p_path limit 1
$$;

-- Redirects are intentionally restricted to internal public URLs. A live entity wins
-- over its historical alias. The write lock serializes graph changes.
alter table public.redirects add constraint seo_redirect_shape check (
  not enabled or (source_path ~ '^(/[a-z0-9]+(-[a-z0-9]+)*)+$' and
    destination_path ~ '^(/|(/[a-z0-9]+(-[a-z0-9]+)*)+)$'
    and (destination_path <> '/' or source_path !~ '^/portfoy/')
    and source_path !~ '^/(admin|personel|api|design-system|portfoy-demo)(/|$)'
    and destination_path !~ '^/(admin|personel|api|design-system|portfoy-demo)(/|$)')
) not valid;
create function app_private.seo_redirect_guard() returns trigger
language plpgsql set search_path='' as $$
begin
  perform pg_advisory_xact_lock(583962481);
  if new.enabled and new.source_path in ('/gayrimenkul','/gayrimenkul/satilik','/gayrimenkul/kiralik','/gayrimenkul/arsa-arazi','/gayrimenkul/ticari',
    '/kurumsal','/kurumsal/hakkimizda','/kurumsal/kurucumuz','/kurumsal/ekibimiz','/kurumsal/yetki-belgeleri','/iletisim',
    '/hizmetler','/bilgi-merkezi','/bolgeler','/piyasa-analizleri','/portfoy-basvurusu','/danismanlik-talebi','/site-bilgileri') then
    raise exception 'SEO redirect cannot replace a fixed route' using errcode='23514';
  end if;
  if new.enabled and exists(select 1 from public.redirects r where r.enabled and r.id<>new.id
    and (r.source_path=new.destination_path or r.destination_path=new.source_path)) then
    raise exception 'SEO redirect chains are not allowed' using errcode='23514';
  end if;
  return new;
end $$;
create trigger seo_redirect_guard before insert or update on public.redirects
for each row execute function app_private.seo_redirect_guard();

create function public.seo_redirect(p_path text) returns text
language sql stable security definer set search_path='' as $$
  select r.destination_path from public.redirects r
  where r.enabled and r.source_path=p_path
    and not exists(select 1 from app_private.seo_catalog s where s.path=p_path)
    and (exists(select 1 from app_private.seo_catalog s where s.path=r.destination_path)
      or r.destination_path in ('/','/gayrimenkul','/gayrimenkul/satilik','/gayrimenkul/kiralik','/gayrimenkul/arsa-arazi','/gayrimenkul/ticari',
        '/kurumsal','/kurumsal/hakkimizda','/kurumsal/kurucumuz','/iletisim','/hizmetler','/bilgi-merkezi','/bolgeler','/piyasa-analizleri'))
  limit 1
$$;

alter table public.articles add column seo_published_slug text;

create function app_private.remember_published_slug() returns trigger
language plpgsql set search_path='' as $$
begin
  new.seo_published_slug := case when new.status='published' then new.slug
    when tg_op='UPDATE' then coalesce(old.seo_published_slug,case when old.status='published' then old.slug end) end;
  return new;
end $$;
create trigger remember_published_slug before insert or update on public.articles
for each row execute function app_private.remember_published_slug();

create function app_private.seo_slug_redirect() returns trigger
language plpgsql security definer set search_path='' as $$
declare prefix text; published_slug text;
begin
  if tg_table_name='properties' then
    if old.published_at is null then return new; end if;
    if old.reference<>new.reference then raise exception 'Published references are immutable' using errcode='23514'; end if;
    prefix='/portfoy/';
    published_slug=old.slug;
  elsif old.kind=new.kind and old.kind in ('article','market_report') then
    published_slug=coalesce(old.seo_published_slug,case when old.status='published' then old.slug end);
    if published_slug is null then return new; end if;
    prefix=case when old.kind='article' then '/rehber/' else '/piyasa-analizleri/' end;
  else return new;
  end if;
  if old.slug=new.slug then return new; end if;
  perform pg_advisory_xact_lock(583962481);
  delete from public.redirects where source_path=prefix||new.slug and destination_path=prefix||old.slug;
  update public.redirects set destination_path=prefix||new.slug where destination_path=prefix||old.slug;
  if published_slug<>new.slug then
    insert into public.redirects(source_path,destination_path,enabled)
      values (prefix||published_slug,prefix||new.slug,true)
      on conflict(source_path) do update set destination_path=excluded.destination_path,enabled=true;
  end if;
  return new;
end $$;
create trigger seo_property_slug after update of slug,reference on public.properties for each row execute function app_private.seo_slug_redirect();
create trigger seo_article_slug after update of slug on public.articles for each row execute function app_private.seo_slug_redirect();

revoke execute on function public.seo_catalog_page(text),public.seo_page(text),public.seo_redirect(text) from public,anon,authenticated,service_role;
grant execute on function public.seo_catalog_page(text),public.seo_page(text),public.seo_redirect(text) to anon,authenticated;
-- Preserve the edit time when the row that supplied lastmod is removed.
create function app_private.seo_touch_after_removal() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_table_name='seo_metadata' then
    update public.articles set updated_at=statement_timestamp() where id=old.article_id and status='published';
    update public.properties set updated_at=statement_timestamp()
      where id=old.property_id and status in ('published','reserved','sold','rented');
  elsif tg_table_name='media' then
    update public.properties p set updated_at=statement_timestamp()
      where p.status in ('published','reserved','sold','rented')
        and exists(select 1 from public.property_images i where i.property_id=p.id and i.media_id=old.id)
        and starts_with(old.public_path,'/public/properties/'||p.id::text||'/');
  elsif old.property_id is not null then
    update public.properties p set updated_at=statement_timestamp()
      where p.id=old.property_id and p.status in ('published','reserved','sold','rented');
  end if;
  return null;
end $$;
create trigger seo_media_removed after update of public_path on public.media
for each row when(old.public_path is not null and old.public_path is distinct from new.public_path)
execute function app_private.seo_touch_after_removal();
create trigger seo_image_removed after delete on public.property_images for each row execute function app_private.seo_touch_after_removal();
create trigger seo_feature_removed after delete on public.property_features for each row execute function app_private.seo_touch_after_removal();
create trigger seo_metadata_removed after delete on public.seo_metadata for each row execute function app_private.seo_touch_after_removal();
revoke execute on function app_private.seo_touch_after_removal() from public,anon,authenticated,service_role;

create or replace function public.search_public_properties(
  p_filters jsonb default '{}'::jsonb,p_collection text default null,p_mode text default 'search',
  p_slug text default null,p_page integer default 1,p_limit integer default 6
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  items jsonb;
  total_rows bigint;
  page_size int := greatest(1,least(24,coalesce(p_limit,6)));
  active_page int;
  page_count int;
begin
  if p_mode is null or p_mode not in ('search','detail','featured','related')
    or (p_collection is not null and p_collection not in ('satilik','kiralik','arsa-arazi','ticari'))
    or jsonb_typeof(p_filters) is distinct from 'object' or pg_column_size(p_filters)>8192
    or (p_mode in ('detail','related') and (p_slug is null or p_slug !~ '^[a-z0-9-]{1,64}$'))
  then raise exception 'invalid query' using errcode='22023'; end if;

  with reference as (
    select kind,district_id from app_private.public_properties where p_mode='related' and slug=p_slug
  ), matched as materialized (
    select p.id,p.slug,p.price,p.gross_area,p.published_at,
      coalesce((select (r.kind=p.kind)::int*2+(r.district_id=p.district_id)::int from reference r),0) as affinity
    from app_private.public_properties p
    where (p_mode<>'detail' or p.slug=p_slug)
      and (p_mode='detail' or p.status in ('published','reserved'))
      and (p_mode<>'featured' or (p.featured and p.status='published'))
      and (p_mode<>'related' or (p.status='published' and p.slug<>p_slug and exists(select 1 from reference)))
      and (p_collection is distinct from 'arsa-arazi' or p.kind='land')
      and (p_collection is distinct from 'ticari' or p.kind='commercial')
      and (case p_collection when 'satilik' then p.deal='Satılık' when 'kiralik' then p.deal='Kiralık'
             else p_filters->>'islem' is null or p.deal::text=p_filters->>'islem' end)
      and (p_filters->>'tur' is null or p.category=p_filters->>'tur'
        or (p_filters->>'tur'='Konut' and p.kind='residential') or (p_filters->>'tur'='İş yeri' and p.category='İşyeri'))
      and (p_filters->>'ilce' is null or p.district=p_filters->>'ilce')
      and (p_filters->>'mahalle' is null or strpos(lower(translate(p.neighborhood,'IİÇĞÖŞÜ','ıiçğöşü')),lower(translate(p_filters->>'mahalle','IİÇĞÖŞÜ','ıiçğöşü'))) > 0)
      and (p_filters->>'secim' is null or p.slug=any((string_to_array(p_filters->>'ilan',','))[1:case when p_filters->>'secim'='karsilastir' then 3 else 60 end]))
      and (p_filters->>'min' is null or p.price >= (p_filters->>'min')::numeric)
      and (p_filters->>'max' is null or p.price <= (p_filters->>'max')::numeric)
      and (p_filters->>'brutMin' is null or p.gross_area >= (p_filters->>'brutMin')::numeric)
      and (p_filters->>'brutMax' is null or p.gross_area <= (p_filters->>'brutMax')::numeric)
      and (p_filters->>'netMin' is null or p.net_area >= (p_filters->>'netMin')::numeric)
      and (p_filters->>'netMax' is null or p.net_area <= (p_filters->>'netMax')::numeric)
      and (p_filters->>'oda' is null or p.rooms=p_filters->>'oda')
      and (p_filters->>'yas' is null or p.building_age <= (p_filters->>'yas')::numeric)
      and (p_filters->>'kat' is null or p.floor = (p_filters->>'kat')::numeric)
      and (p_filters->>'isitma' is null or p.heating=p_filters->>'isitma')
      and (p_filters->>'esya' is null or p.furnished=(p_filters->>'esya'='esyalı'))
      and (p_filters->>'imar' is null or p.zoning=p_filters->>'imar')
  ), counts as (
    select count(*) as total_rows, greatest(1,ceil(count(*)::numeric/page_size))::int as pages from matched
  ), windowed as (
    select m.* from matched m
    order by affinity desc,
      case when p_filters->>'sirala'='fiyat-artan' then price end asc,
      case when p_filters->>'sirala'='fiyat-azalan' then price end desc,
      case when p_filters->>'sirala'='alan-azalan' then gross_area end desc,
      case when coalesce(p_filters->>'sirala','yeni')='yeni' then published_at end desc,
      slug
    offset (select (greatest(1,least(coalesce(p_page,1),pages))-1)::bigint*page_size from counts)
    limit page_size
  ), payload as (
    select w.*, jsonb_strip_nulls(jsonb_build_object(
      'slug',p.slug,'reference',p.reference,'title',p.title,'description',p.description,
      'deal',p.deal,'status',p.status,'kind',p.kind,'category',p.category,'district',p.district,'neighborhood',p.neighborhood,
      'price',p.price,'grossArea',p.gross_area,'netArea',p.net_area,'rooms',p.rooms,'buildingAge',p.building_age,
      'floor',p.floor,'heating',p.heating,'furnished',p.furnished,'zoning',p.zoning,'roadAccess',p.road_access,
      'usage',p.usage,'frontage',p.frontage,'listedAt',p.published_at,'featured',p.featured,'showDistrictMap',p.show_district_map,
      'images',coalesce(media.gallery,'[]'::jsonb),
      'floorPlan',media.floor_plan,
      'video',case when media.video_path is not null then jsonb_build_object('path',media.video_path,'captions',media.captions_path) end,
      'features',coalesce((select jsonb_agg(f.label order by f.label) from public.property_features f where f.property_id=p.id),'[]'::jsonb),
      'consultant',case when c.public_approved and staff.active and staff.role='consultant'
        then jsonb_build_object('name',c.public_name,'businessPhone',c.business_phone,'businessWhatsApp',c.business_whatsapp) end
    )) as item
    from windowed w
    join app_private.public_properties p on p.id=w.id
    left join public.consultants c on c.id=p.consultant_id
    left join public.profiles staff on staff.id=c.profile_id
    left join lateral (
      select jsonb_agg(jsonb_build_object('path',m.public_path,'alt',i.alt,'caption',i.caption) order by i.position)
          filter(where i.purpose='gallery' and m.mime like 'image/%') as gallery,
        (jsonb_agg(jsonb_build_object('path',m.public_path,'alt',i.alt,'caption',i.caption) order by i.position)
          filter(where i.purpose='floor_plan' and m.mime like 'image/%'))->0 as floor_plan,
        (array_agg(m.public_path order by i.position) filter(where i.purpose='video' and m.mime like 'video/%'))[1] as video_path,
        (array_agg(m.public_path order by i.position) filter(where i.purpose='captions' and m.mime='text/vtt'))[1] as captions_path
      from public.property_images i join public.media m on m.id=i.media_id
      where i.property_id=p.id and m.public_path is not null and m.reviewed_at <= statement_timestamp()
        and starts_with(m.public_path,'/public/properties/' || p.id::text || '/')
    ) media on true
  )
  select counts.total_rows,counts.pages,greatest(1,least(coalesce(p_page,1),counts.pages)),
    coalesce((select jsonb_agg(item order by affinity desc,
      case when p_filters->>'sirala'='fiyat-artan' then price end asc,
      case when p_filters->>'sirala'='fiyat-azalan' then price end desc,
      case when p_filters->>'sirala'='alan-azalan' then gross_area end desc,
      case when coalesce(p_filters->>'sirala','yeni')='yeni' then published_at end desc,slug) from payload),'[]'::jsonb)
  into total_rows,page_count,active_page,items from counts;
  return jsonb_build_object('items',items,'total',total_rows,'pages',page_count,'page',active_page,
    'inventory',case when total_rows>0 then 1 when exists(select 1 from app_private.public_properties) then 1 else 0 end);
end $$;

drop function public.insights_read(text,text,text,text,boolean,int);
create function public.insights_read(p_kind text default null,p_slug text default null,p_district text default null,
  p_neighborhood text default null,p_district_only boolean default false,p_limit int default 24,p_offset int default 0) returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(to_jsonb(entries)-'id' order by entries.published_at desc,entries.slug),'[]'::jsonb)
  from (
    select * from app_private.insights_public where (p_kind is null or kind=p_kind) and (p_slug is null or slug=p_slug)
      and (p_district is null or district=p_district) and (p_neighborhood is null or neighborhood=p_neighborhood)
      and (not p_district_only or neighborhood is null)
    order by published_at desc,slug limit greatest(1,least(40,coalesce(p_limit,24))) offset greatest(0,coalesce(p_offset,0))
  ) entries
$$;

revoke execute on function public.insights_read(text,text,text,text,boolean,int,int) from public,anon,authenticated,service_role;
grant execute on function public.insights_read(text,text,text,text,boolean,int,int) to anon,authenticated;
commit;
