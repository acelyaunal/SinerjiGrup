begin;
insert into auth.users(id) values ('10000000-0000-4000-a000-000000000001'),('10000000-0000-4000-a000-000000000002'),('10000000-0000-4000-a000-000000000003');
insert into public.profiles(id,display_name,role) values
 ('10000000-0000-4000-a000-000000000001','Admin test','admin'),
 ('10000000-0000-4000-a000-000000000002','Consultant test','consultant'),
 ('10000000-0000-4000-a000-000000000003','Editor test','content_editor');
insert into public.consultants(id,profile_id,public_name) values
 ('20000000-0000-4000-a000-000000000002','10000000-0000-4000-a000-000000000002','Test');
insert into public.properties(id,slug,reference,title,description,type_id,kind,deal,district_id,consultant_id,price,gross_area)
select '30000000-0000-4000-a000-000000000002','admin-test-draft','ADM-TEST-001','Test draft','Test description',
 t.id,t.kind,'Satılık',d.id,'20000000-0000-4000-a000-000000000002',1000000,80
from public.property_types t cross join public.districts d where t.slug='daire' and d.slug='merkez';
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-4000-a000-000000000002';
insert into public.properties(slug,reference,title,description,type_id,kind,deal,district_id,consultant_id,price,gross_area)
select 'admin-consultant-create','ADM-TEST-002','Consultant draft','Test',
 t.id,t.kind,'Satılık',d.id,'20000000-0000-4000-a000-000000000002',1000000,80
from public.property_types t cross join public.districts d where t.slug='daire' and d.slug='merkez';
select test.assert((select count(*)=1 from public.properties where slug='admin-consultant-create'),'consultant draft creation');
update public.properties set price=1100000 where slug='admin-test-draft';
select test.assert((select previous_price=1000000 and next_price=1100000 from public.property_price_history),'price history recorded');
select test.denied('delete from public.property_price_history');

select public.register_property_image('30000000-0000-4000-a000-000000000002','test-one',
 '/staging/properties/30000000-0000-4000-a000-000000000002/70000000-0000-4000-a000-000000000001.webp','image/webp',500,'first');
select public.register_property_image('30000000-0000-4000-a000-000000000002','test-two',
 '/staging/properties/30000000-0000-4000-a000-000000000002/70000000-0000-4000-a000-000000000002.webp','image/webp',500,'second');
select public.move_property_image((select id from public.property_images where alt='second'),-1);
select test.assert((select position=0 from public.property_images where alt='second'),'image sorting works');
select test.assert(public.can_upload_property_image('30000000-0000-4000-a000-000000000002'),'assigned draft with room can upload');
reset role;
update public.property_images set position=39 where alt='first';
set local role authenticated;
select test.assert(not public.can_upload_property_image('30000000-0000-4000-a000-000000000002'),'full gallery stops before provider upload');
select test.assert(public.can_upload_property_video('30000000-0000-4000-a000-000000000002'),'assigned draft can upload video even with a full gallery');
select test.denied($q$select public.register_property_video('30000000-0000-4000-a000-000000000002','wrong-video',
 '/staging/properties/30000000-0000-4000-a000-000000000003/70000000-0000-4000-a000-000000000003.mp4',500,'Wrong folder')$q$,'23514');
select public.register_property_video('30000000-0000-4000-a000-000000000002','test-video',
 '/staging/properties/30000000-0000-4000-a000-000000000002/70000000-0000-4000-a000-000000000003.mp4',500,'Private test video');
select test.assert(exists(select 1 from public.property_images i join public.media m on m.id=i.media_id
  where i.purpose='video' and m.mime='video/mp4' and m.public_path is null),'video registration remains private');
select test.assert(not public.can_upload_property_video('30000000-0000-4000-a000-000000000002'),'one video per draft');
select public.transition_property('30000000-0000-4000-a000-000000000002','pending-verification');
select test.denied($q$select public.move_property_image((select id from public.property_images where alt='first'),1)$q$);

set local request.jwt.claim.sub='10000000-0000-4000-a000-000000000001';
insert into storage.objects(bucket_id,name) values('property-private','30000000-0000-4000-a000-000000000002/document.pdf');
insert into public.property_documents(id,property_id,object_key,kind) values
 ('40000000-0000-4000-a000-000000000002','30000000-0000-4000-a000-000000000002','30000000-0000-4000-a000-000000000002/document.pdf','authorization');
insert into public.property_authorizations(property_id,document_id,verified_by,starts_at,expires_at) values
 ('30000000-0000-4000-a000-000000000002','40000000-0000-4000-a000-000000000002','10000000-0000-4000-a000-000000000001',now()-interval '1 day',now()+interval '1 day');
select test.denied($q$select public.transition_property('30000000-0000-4000-a000-000000000002','published')$q$,'23514');
select test.assert((select status='pending-verification' from public.properties where slug='admin-test-draft'),'publication attempt did not change draft state');
select public.transition_property('30000000-0000-4000-a000-000000000002','archived');
select test.assert((select status='archived' from public.properties where slug='admin-test-draft'),'archive works');

insert into public.site_settings(key,value) values('company_team','[{"verificationStatus":"needs_confirmation","publicationStatus":"draft"}]');
update public.site_settings set value='[]' where key='company_team';
select test.assert((select value='[]' from public.site_settings where key='company_team'),'administrator can create and edit a private company file');

set local request.jwt.claim.sub='10000000-0000-4000-a000-000000000003';
select test.assert((select count(*)=0 from public.site_settings where key='company_team'),'content editor cannot read company research');
select test.denied($q$insert into public.site_settings(key,value) values('company_copy','{}')$q$);
select test.assert((select count(*)=0 from public.property_price_history),'content editor cannot read property prices');
insert into public.articles(kind,slug,title,body) values('service','admin-test-service','Test service','Private draft');
update public.articles set body='Edited service draft' where slug='admin-test-service';
select test.assert((select body='Edited service draft' from public.articles where slug='admin-test-service'),'editor can save draft');
select test.denied($q$select public.publish_article((select id from public.articles where slug='admin-test-service'),true)$q$);

set local role anon;
select test.denied($q$select public.can_upload_property_video('30000000-0000-4000-a000-000000000002')$q$);
select test.denied('select * from public.media');
select test.denied('select * from public.site_settings');
select test.denied('select * from public.property_price_history');
select test.assert((public.search_public_properties()->>'total')::int=0,'public listing remains blocked');
do $$ begin
  for count in 1..6 loop perform test.assert(public.consume_admin_login(repeat('a',64)),'login within limit'); end loop;
  perform test.assert(not public.consume_admin_login(repeat('a',64)),'login rate limit');
end $$;
rollback;
