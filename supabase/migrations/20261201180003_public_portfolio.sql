begin;
create view app_private.public_properties as
select p.*, t.name as category, d.name as district, coalesce(n.name,'') as neighborhood
from public.properties p
join public.property_types t on t.id=p.type_id
join public.districts d on d.id=p.district_id
join public.cities ci on ci.id=d.city_id and ci.slug='sinop'
left join public.neighborhoods n on n.id=p.neighborhood_id
where p.status in ('published','reserved','sold','rented') and not p.is_demo
  and p.approved_at <= statement_timestamp() and p.published_at <= statement_timestamp()
  and app_private.has_authorization(p.id);
revoke all on app_private.public_properties from public,anon,authenticated;

create function public.search_public_properties(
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

revoke execute on function public.search_public_properties(jsonb,text,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.search_public_properties(jsonb,text,text,text,integer,integer) to anon,authenticated;
commit;
