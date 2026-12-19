begin;
insert into auth.users(id) values ('be000000-0000-4000-a000-000000000001'),('be000000-0000-4000-a000-000000000002'),
 ('be000000-0000-4000-a000-000000000003');
insert into public.profiles(id,display_name,role) values
 ('be000000-0000-4000-a000-000000000001','Local Admin','admin'),
 ('be000000-0000-4000-a000-000000000002','Local Publisher','super_admin'),
 ('be000000-0000-4000-a000-000000000003','Local Consultant','consultant');

set local role authenticated;
set local request.jwt.claim.sub='be000000-0000-4000-a000-000000000002';
select test.assert(public.company_contact_workflow('draft',p_email=>'first@example.test'),'draft recorded');
select (public.company_contact_staff()->'versions'->0->>'id') as first_id \gset
select test.assert(not public.company_contact_workflow('review',:'first_id',p_reference=>'local only'),'self review rejected');
set local role anon;
select test.assert(public.company_contact_public() is null,'draft hidden');
select test.denied('select * from app_private.company_contact_versions');
select test.denied('select public.company_contact_staff()');

set local role authenticated;
set local request.jwt.claim.sub='be000000-0000-4000-a000-000000000003';
select test.assert(public.company_contact_staff() is null and not public.company_contact_workflow('draft',p_email=>'blocked@example.test'),'consultant denied');
set local request.jwt.claim.sub='be000000-0000-4000-a000-000000000001';
select test.assert(public.company_contact_workflow('review',:'first_id',p_reference=>'local evidence'),'review recorded');
select test.assert(not public.company_contact_workflow('publish',:'first_id'),'admin cannot publish');
set local request.jwt.claim.sub='be000000-0000-4000-a000-000000000002';
select test.assert(public.company_contact_workflow('publish',:'first_id'),'separate publisher approves');
select test.assert(public.company_contact_workflow('draft',p_email=>'second@example.test'),'second version drafted');
select (public.company_contact_staff()->'versions'->0->>'id') as second_id \gset
select test.assert(not public.company_contact_workflow('publish',:'second_id'),'unreviewed version cannot publish');
set local request.jwt.claim.sub='be000000-0000-4000-a000-000000000001';
select test.assert(public.company_contact_workflow('review',:'second_id',p_reference=>'local evidence'),'review next');
set local request.jwt.claim.sub='be000000-0000-4000-a000-000000000002';
select test.assert(public.company_contact_workflow('publish',:'second_id'),'publish next');
select test.assert(public.company_contact_workflow('rollback',:'first_id'),'restore previously published version');
select test.assert(public.company_contact_staff()->'events'->0->>'action'='rollback','rollback recorded');
set local role anon;
select test.assert(public.company_contact_public()='{"email":"first@example.test","phone":null}'::jsonb,'only reviewed allowlist restored');
set local role authenticated;
select test.assert(public.company_contact_workflow('withdraw',:'first_id'),'withdraw recorded');
select test.assert(public.company_contact_public() is null,'public output cleared');
rollback;
