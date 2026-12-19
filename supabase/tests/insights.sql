begin;
insert into auth.users(id) values('71000000-0000-4000-a000-000000000001'),('71000000-0000-4000-a000-000000000002');
insert into public.profiles(id,display_name,role) values
 ('71000000-0000-4000-a000-000000000001','Local administrator','admin'),
 ('71000000-0000-4000-a000-000000000002','Local editor','content_editor');

set local role authenticated;
set local request.jwt.claim.sub='71000000-0000-4000-a000-000000000002';
insert into public.articles(kind,slug,title,body,editorial)
values('article','test-draft','Synthetic guide','Synthetic body',
  '{"summary":"Synthetic content used for isolated verification.","author":"Test Author","expertise":"Test-only professional profile","expertiseEvidence":"internal evidence only","sources":[{"label":"Official test source","href":"https://example.test","internal":"private source notes"}],"sections":[{"key":"first","heading":"First section","body":"This only verifies that draft metadata has enough detail.","internal":"private section notes"},{"key":"second","heading":"Second section","body":"This text is never a real production editorial article."}]}')
returning id,updated_at \gset guide_
select test.assert(not public.insights_publish(:'guide_id',:'guide_updated_at','local review'),'editors cannot publish');
select test.assert(jsonb_array_length(public.insights_read())=0,'draft hidden');
insert into public.articles(kind,slug,title,body,editorial) select 'market_report','test-market','Synthetic market','Test only',editorial from public.articles where id=:'guide_id' returning id,updated_at \gset market_

set local request.jwt.claim.sub='71000000-0000-4000-a000-000000000001';
select test.assert(not public.insights_publish(:'market_id',:'market_updated_at','local review'),'missing data cannot become report');
insert into public.articles(kind,slug,title,body,editorial)
select 'article','duplicate-heading-ids','Duplicate anchors','Test only',
  jsonb_set(editorial,'{sections,1,key}','"first"')
from public.articles where id=:'guide_id' returning id,updated_at \gset duplicate_
select test.denied(format('select public.insights_publish(%L,%L,%L)',:'duplicate_id',:'duplicate_updated_at','local review'),'23514');
select test.assert((select status='draft' from public.articles where id=:'duplicate_id'),'invalid heading anchors stay in review');

update public.articles set editorial=editorial||jsonb_build_object(
  'commentary','Synthetic commentary, only for PostgreSQL test coverage.',
  'market','{"basis":"asking","period":"Synthetic period","sampleSize":5,"methodology":"Synthetic comparison procedure for the isolated test environment.","limitations":"These observations are not genuine market information.","median":500,"unit":"TL","series":[{"period":"Synthetic point","value":500,"internal":"private chart note"}]}'::jsonb
) where id=:'market_id' returning updated_at \gset reviewed_market_
select test.assert(public.insights_publish(:'market_id',:'reviewed_market_updated_at','local review'),'complete report can publish');
select test.assert(public.insights_read('market_report')->0->'editorial'->'market'->>'basis'='asking','request and transaction basis are retained');
select test.assert(public.insights_read('market_report')::text not like '%private chart note%','private chart keys excluded');
select test.assert(not public.insights_publish(:'guide_id','2000-01-01','local review'),'stale edited version cannot publish');
select test.assert(public.insights_publish(:'guide_id',:'guide_updated_at','local review'),'admin can publish reviewed edition');
insert into public.seo_metadata(article_id,title,description) values(:'guide_id','Test custom title','Public metadata supplied by staff.');
insert into public.redirects(source_path,destination_path,enabled) values('/eski-adres','/rehber/test-draft',true),('/inceleme-bekleyen','/rehber/missing',true);
select test.denied($q$insert into public.redirects(source_path,destination_path,enabled) values('/zincir','/eski-adres',true)$q$,'23514');
select test.denied($q$insert into public.redirects(source_path,destination_path,enabled) values('/portfoy/eski','/',true)$q$,'23514');
set local role anon;
select test.assert(public.seo_redirect('/eski-adres')='/rehber/test-draft','active public redirect resolved');
select test.assert(public.seo_redirect('/inceleme-bekleyen') is null,'redirect to absent entity suppressed');
select test.assert(public.seo_page('/rehber/test-draft')->>'title'='Test custom title','published SEO metadata exposed');
select test.assert((public.seo_catalog_page() @> '[{"path":"/rehber/test-draft"}]'::jsonb) and
  not public.seo_catalog_page('/rehber/test-draft') @> '[{"path":"/rehber/test-draft"}]'::jsonb,'sitemap keyset excludes cursor');
select test.denied('select * from public.redirects');
select test.assert(jsonb_array_length(public.insights_read('article'))=1,'reviewed guide is public');
select test.assert(public.insights_read('article')::text not like '%internal evidence%' and public.insights_read('article')::text not like '%private source%'
 and public.insights_read('article')::text not like '%private section%','private evidence and nested keys excluded');
select test.denied('select * from public.articles');

set local role authenticated;
set local request.jwt.claim.sub='71000000-0000-4000-a000-000000000001';
update public.articles set body='A revised version that must return to the queue' where id=:'guide_id';
select test.assert(jsonb_array_length(public.insights_read('article'))=0,'edits invalidate publication');
select test.assert(public.seo_page('/rehber/test-draft') is null and public.seo_redirect('/eski-adres') is null,'metadata and aliases withdrawn with publication');
update public.articles set slug='test-new-url' where id=:'guide_id' returning updated_at \gset renamed_
select test.assert(public.insights_publish(:'guide_id',:'renamed_updated_at','new URL review'),'slug edit reapproved');
select test.assert(public.seo_redirect('/rehber/test-draft')='/rehber/test-new-url','former slug redirects after review');
select test.assert(public.seo_redirect('/eski-adres')='/rehber/test-new-url','previous aliases redirect directly');
select public.seo_page('/rehber/test-new-url')->>'updatedAt' as value \gset prior_
reset role;
delete from public.seo_metadata where article_id=:'guide_id';
set local role authenticated;
select test.assert((public.seo_page('/rehber/test-new-url')->>'updatedAt')::timestamptz >= :'prior_value'::timestamptz
  and public.seo_page('/rehber/test-new-url')->>'title' is null,'removing SEO metadata refreshes public lastmod');
select test.assert(jsonb_array_length(public.insights_read('article',null,null,null,false,24,1))=0,'archive offset excludes first record');
select id from public.districts where slug='merkez' \gset district_
select id from public.neighborhoods where slug='ada' and district_id=:'district_id' \gset area_
insert into public.articles(kind,slug,title,body,district_id,editorial)
select 'regional_guide','test-region','Synthetic district','Test only',:'district_id',
  editorial||jsonb_build_object('photo','sinop-merkez','commentary','This invented text exists only inside the test.',
  'faq','[{"question":"Test question?","answer":"Synthetic answer used inside the isolated SQL migration check."}]'::jsonb,
  'sections',(select jsonb_agg(jsonb_build_object('key',key,'heading',key,'body','This text exists exclusively to test approval conditions.'))
    from unnest(array['overview','location','housing','transport','daily','amenities','considerations']) key))
from public.articles where id=:'guide_id' returning id,updated_at \gset region_
select test.assert(not public.insights_publish(:'region_id',:'region_updated_at','local review'),'no regional publishing without coverage');
select test.assert(public.insights_set_coverage(:'district_id',null,'local scope check',true),'company coverage recorded');
select test.assert(public.insights_publish(:'region_id',:'region_updated_at','local review'),'covered district can publish');
insert into public.articles(kind,slug,title,body,district_id,neighborhood_id,editorial)
  select 'regional_guide','test-neighborhood','Synthetic neighborhood','Test only',district_id,:'area_id',editorial
  from public.articles where id=:'region_id' returning id,updated_at \gset neighborhood_
select test.assert(not public.insights_publish(:'neighborhood_id',:'neighborhood_updated_at','local review'),'neighborhood requires independent scope');
select test.assert(public.insights_set_coverage(:'district_id',:'area_id','local neighborhood check',true),'independent coverage stored');
select test.assert(public.insights_publish(:'neighborhood_id',:'neighborhood_updated_at','local review'),'neighborhood with parent is public');
select test.assert(jsonb_array_length(public.insights_read('regional_guide',null,'merkez','ada'))=1,'canonical neighborhood lookup resolves');
select test.assert(public.insights_set_coverage(:'district_id',null,'local coverage removed',false),'coverage can be removed');
select test.assert(jsonb_array_length(public.insights_read('regional_guide'))=0,'removing district coverage hides entire branch');
rollback;
