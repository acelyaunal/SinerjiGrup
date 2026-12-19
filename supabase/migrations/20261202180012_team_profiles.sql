begin;
alter table public.articles drop constraint private_editorial_drafts;
alter table public.articles add constraint private_editorial_drafts
  check(kind in ('article','regional_guide','market_report','team') or status<>'published');
alter table public.articles drop constraint public_article_section_keys;
alter table public.articles add constraint public_article_section_keys
  check (status <> 'published' or kind='team' or app_private.insights_sections_have_keys(editorial->'sections'));

create function public.team_publish(p_id uuid,p_expected timestamptz,p_reference text) returns boolean
language plpgsql security definer set search_path='' as $$
declare row public.articles%rowtype;
begin
  if not app_private.admin() or coalesce(length(trim(p_reference)),0) not between 4 and 240 then return false; end if;
  select * into row from public.articles where id=p_id and updated_at=p_expected and kind='team' and status='draft' for update;
  if not found or row.editorial->>'verification' is distinct from 'approved'
    or row.editorial->'active' is distinct from 'true'::jsonb
    or (row.slug='numan-ogun-ozturk' and row.title<>'Numan Ogün Öztürk')
    or row.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or coalesce(length(trim(row.editorial->>'title')),0) not between 2 and 120
    or coalesce(length(trim(row.body)),0) not between 40 and 8000
  then return false; end if;
  update public.articles set status='published',published_at=statement_timestamp(),reviewed_at=statement_timestamp(),
    reviewed_by=auth.uid(),review_reference=trim(p_reference) where id=row.id;
  return true;
end $$;

create function app_private.team_strings(value jsonb) returns jsonb
language sql immutable set search_path='' as $$
  select coalesce(jsonb_agg(item order by position),'[]') from
  jsonb_array_elements(case when jsonb_typeof(value)='array' then value else '[]'::jsonb end)
    with ordinality items(item,position) where jsonb_typeof(item)='string'
$$;
create function public.team_read() returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'name',title,'bio',body,'updatedAt',updated_at,
    'title',case when jsonb_typeof(editorial->'title')='string' then editorial->'title' end,'specialties',app_private.team_strings(editorial->'specialties'),'education',app_private.team_strings(editorial->'education'),
    'timeline',app_private.team_strings(editorial->'timeline'),'certificates',app_private.team_strings(editorial->'certificates'),'message',case when jsonb_typeof(editorial->'message')='string' then editorial->'message' end,
    'linkedin',case when jsonb_typeof(editorial->'linkedin')='string' then editorial->'linkedin' end,'email',case when jsonb_typeof(editorial->'email')='string' then editorial->'email' end,'portrait',case when jsonb_typeof(editorial->'portrait')='string' then editorial->'portrait' end,
    'order',case when jsonb_typeof(editorial->'order')='number' then editorial->'order' end,'seoTitle',case when jsonb_typeof(editorial->'seoTitle')='string' then editorial->'seoTitle' end,'seoDescription',case when jsonb_typeof(editorial->'seoDescription')='string' then editorial->'seoDescription' end) order by slug),'[]')
  from public.articles where kind='team' and status='published' and reviewed_at is not null and reviewed_by is not null
    and published_at<=statement_timestamp() and editorial->>'verification'='approved' and editorial->'active'='true'::jsonb
$$;
revoke execute on function public.team_read(),public.team_publish(uuid,timestamptz,text) from public,anon,authenticated,service_role;
grant execute on function public.team_read() to anon,authenticated;
grant execute on function public.team_publish(uuid,timestamptz,text) to authenticated;
create function public.team_author_path(p_kind text,p_slug text) returns text
language sql stable security definer set search_path='' as $$
  select t.slug from app_private.insights_public i
  join public.articles a on a.id=i.id
  join public.articles t on t.slug=a.editorial->>'authorProfile' and t.kind='team'
  where i.kind=p_kind and i.slug=p_slug and t.status='published' and t.reviewed_at is not null
    and t.published_at<=statement_timestamp() and t.editorial->>'verification'='approved'
    and t.editorial->'active'='true'::jsonb and t.title=i.editorial->>'author'
  limit 1
$$;
revoke execute on function public.team_author_path(text,text) from public,anon,authenticated,service_role;
grant execute on function public.team_author_path(text,text) to anon,authenticated;
create function public.team_author_articles(p_profile text) returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('title',title,'slug',slug) order by published_at desc,slug),'[]')
  from (
    select i.title,i.slug,i.published_at from app_private.insights_public i
    where i.kind='article' and public.team_author_path(i.kind,i.slug)=p_profile
    order by i.published_at desc,i.slug limit 6
  ) authored
$$;
revoke execute on function public.team_author_articles(text) from public,anon,authenticated,service_role;
grant execute on function public.team_author_articles(text) to anon,authenticated;
commit;
