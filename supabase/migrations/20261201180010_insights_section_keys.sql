begin;

-- The editor and the public reader use section keys as unique heading anchors.
-- Keep writes through the database API consistent with both.
create function app_private.insights_sections_have_keys(sections jsonb) returns boolean
language sql immutable set search_path='' as $$
  select case when jsonb_typeof(sections) = 'array' then (
    select count(*) = count(distinct section->>'key') and
      coalesce(bool_and(jsonb_typeof(section->'key') = 'string' and
        (section->>'key') ~ '^[a-z][a-z0-9-]{0,39}$'), false)
    from jsonb_array_elements(sections) section
  ) else false end
$$;

-- Keep invalid existing publications out of the catalog and send them back to review.
update public.articles
set status='draft',published_at=null,reviewed_at=null,reviewed_by=null,review_reference=null
where status='published' and not app_private.insights_sections_have_keys(editorial->'sections');

alter table public.articles add constraint public_article_section_keys
  check (status <> 'published' or app_private.insights_sections_have_keys(editorial->'sections'));

commit;
