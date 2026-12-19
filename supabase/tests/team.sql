begin;
insert into auth.users(id) values ('ba000000-0000-4000-a000-000000000001'),('ba000000-0000-4000-a000-000000000002');
insert into public.profiles(id,display_name,role) values
 ('ba000000-0000-4000-a000-000000000001','Local admin','admin'),('ba000000-0000-4000-a000-000000000002','Local editor','content_editor');
set local role authenticated;
set local request.jwt.claim.sub='ba000000-0000-4000-a000-000000000002';
insert into public.articles(kind,slug,title,body,editorial)
values('team','local-team-profile','Synthetic Profile','This public-facing sample text is only used by the local SQL test.',
'{"title":"Synthetic Role","active":true,"verification":"needs_confirmation","specialties":["Synthetic topic",{"privateNote":"secret"}],"privateNote":"secret"}')
returning id,updated_at \gset profile_
select test.assert(not public.team_publish(:'profile_id',:'profile_updated_at','review proof'),'editor cannot publish');
set local role anon;
select test.assert(public.team_read()='[]'::jsonb,'draft excluded');
select test.denied('select * from public.articles');
set local role authenticated;
set local request.jwt.claim.sub='ba000000-0000-4000-a000-000000000001';
select test.assert(not public.team_publish(:'profile_id',:'profile_updated_at','review proof'),'unverified profile excluded');
update public.articles set editorial=editorial||'{"verification":"approved"}' where id=:'profile_id' returning updated_at \gset approved_
select test.assert(public.team_publish(:'profile_id',:'approved_updated_at','review proof'),'approved profile can publish');
insert into public.articles(kind,slug,title,body,editorial)
values('article','team-test-guide','Synthetic guide','Synthetic body',
  '{"summary":"Synthetic content used for isolated verification.","author":"Synthetic Profile","authorProfile":"local-team-profile","expertise":"Test-only professional profile","expertiseEvidence":"internal evidence only","sources":[{"label":"Official test source","href":"https://example.test","internal":"private source notes"}],"sections":[{"key":"first","heading":"First section","body":"This only verifies that draft metadata has enough detail.","internal":"private section notes"},{"key":"second","heading":"Second section","body":"This text is never a real production editorial article."}]}')
returning id,updated_at \gset guide_
select test.assert(public.team_author_articles('local-team-profile')='[]'::jsonb,'draft article excluded');
select test.assert(public.insights_publish(:'guide_id',:'guide_updated_at','local review'),'reviewed article published');
set local role anon;
select test.assert(public.team_author_path('article','team-test-guide')='local-team-profile' and public.team_author_articles('local-team-profile')->0->>'slug'='team-test-guide','explicit approved author links in both directions');
select test.assert(public.team_read()->0->>'slug'='local-team-profile' and public.team_read()::text not like '%secret%','public whitelist excludes private nested entries');
set local role authenticated;
update public.articles set body='Updated text requiring an independent publication decision.' where id=:'profile_id';
select test.assert(public.team_read()='[]'::jsonb,'editing withdraws publication');
select test.assert(public.team_author_path('article','team-test-guide') is null and public.team_author_articles('local-team-profile')='[]'::jsonb,'withdrawing the profile removes author links');
rollback;
