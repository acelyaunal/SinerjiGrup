begin;
select test.assert((select count(*)=1 from public.properties where is_demo),'local seed is idempotent');
select test.assert((select count(*)=23 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relrowsecurity),'all application tables have RLS');

insert into auth.users(id) select ('00000000-0000-4000-a000-'||lpad(i::text,12,'0'))::uuid from generate_series(1,6) i;
insert into public.profiles(id,display_name,role,active) values
 ('00000000-0000-4000-a000-000000000001','Test Super','super_admin',true),
 ('00000000-0000-4000-a000-000000000002','Test Admin','admin',true),
 ('00000000-0000-4000-a000-000000000003','Test Consultant A','consultant',true),
 ('00000000-0000-4000-a000-000000000004','Test Consultant B','consultant',true),
 ('00000000-0000-4000-a000-000000000005','Test Editor','content_editor',true),
 ('00000000-0000-4000-a000-000000000006','Test Disabled','admin',false);
insert into public.consultants(id,profile_id,public_name,public_approved) values
 ('10000000-0000-4000-a000-000000000003','00000000-0000-4000-a000-000000000003','Test A',true),
 ('10000000-0000-4000-a000-000000000004','00000000-0000-4000-a000-000000000004','Test B',false);
insert into public.customers(id,assigned_to,name) values
 ('20000000-0000-4000-a000-000000000003','00000000-0000-4000-a000-000000000003','Test Customer A'),
 ('20000000-0000-4000-a000-000000000004','00000000-0000-4000-a000-000000000004','Test Customer B');
insert into public.properties(id,slug,reference,title,description,type_id,kind,deal,district_id,consultant_id,price,gross_area)
select ('30000000-0000-4000-a000-00000000000'||k)::uuid,'test-property-'||k,'TEST-'||k,'Test Property '||k,'Test description',
 t.id,t.kind,'Satılık',d.id,('10000000-0000-4000-a000-00000000000'||k)::uuid,1000000*k,90
from public.property_types t cross join public.districts d cross join generate_series(3,4) k where t.slug='daire' and d.slug='merkez';

select test.assert((select not public from storage.buckets where id='property-private'),'documents bucket is private');
set local role anon;
select test.denied('select * from public.customers');
select test.denied('select * from public.properties');
select test.denied('select * from public.property_authorizations');
select test.denied('select * from public.property_documents');
select test.denied('select * from public.audit_logs');
select test.denied('select public.current_staff_role()');
select test.assert(public.search_public_properties()->>'total'='0','drafts are invisible');

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-a000-000000000003';
select test.assert(public.current_staff_role()='consultant','staff role resolved in database');
select test.assert((select count(*)=1 from public.properties),'consultant only sees assigned property');
select test.assert((select count(*)=1 from public.customers),'consultant only sees assigned customer');
select test.denied($q$insert into storage.objects(bucket_id,name) values('property-private','30000000-0000-4000-a000-000000000003/document.pdf')$q$);
select test.denied($q$select public.create_customer_lead('Test outside','consultation',p_staff=>'00000000-0000-4000-a000-000000000004')$q$);
select test.denied($q$select public.create_customer_lead('Rollback example','consultation',p_message=>repeat('x',4001))$q$,'23514');
select test.assert((select count(*)=1 from public.customers),'customer insert rolled back if lead insert failed');
select public.create_customer_lead('Test lead contact','consultation',p_email=>'example@example.test');
select test.assert((select count(*)=1 from public.leads),'atomic lead belongs to current consultant');
select test.assert(public.can_upload_property_image('30000000-0000-4000-a000-000000000003'),'can upload to own draft');
select test.assert(not public.can_upload_property_image('30000000-0000-4000-a000-000000000004'),'cannot upload to other consultant');
select test.denied($q$update public.profiles set role='super_admin'$q$);
select test.denied($q$update public.properties set status='published'$q$);
select test.denied($q$select public.transition_property('30000000-0000-4000-a000-000000000004','pending-verification')$q$);
select test.denied($q$select public.transition_property('30000000-0000-4000-a000-000000000003','published')$q$);
select test.denied($q$select public.assign_customer('20000000-0000-4000-a000-000000000004',null)$q$);
select test.denied($q$insert into public.leads(customer_id,kind) values('20000000-0000-4000-a000-000000000004','consultation')$q$);
select test.denied($q$select public.approve_property_media('00000000-0000-4000-a000-000000000001','/public/other.webp')$q$);
select public.register_property_image('30000000-0000-4000-a000-000000000003','test-provider',
 '/staging/properties/30000000-0000-4000-a000-000000000003/70000000-0000-4000-a000-000000000003.webp','image/webp',500,'Test');
select public.transition_property('30000000-0000-4000-a000-000000000003','pending-verification');
select test.assert(not public.can_upload_property_image('30000000-0000-4000-a000-000000000003'),'submitted listing frozen');

set local request.jwt.claim.sub='00000000-0000-4000-a000-000000000005';
select test.assert((select count(*)=0 from public.customers),'editor cannot read CRM');
select test.denied($q$select public.publish_article('00000000-0000-4000-a000-000000000001',true)$q$);
insert into public.articles(kind,slug,title,body) values ('article','test-editor','Test editor','Test body');

set local request.jwt.claim.sub='00000000-0000-4000-a000-000000000006';
select test.assert(public.current_staff_role() is null,'disabled staff rejected');
select test.assert((select count(*)=0 from public.properties),'disabled staff cannot read properties');

set local request.jwt.claim.sub='00000000-0000-4000-a000-000000000002';
select test.denied($q$select public.set_staff_access('00000000-0000-4000-a000-000000000002','x','super_admin',true)$q$);
select test.denied($q$delete from public.audit_logs$q$);
select test.denied($q$select public.transition_property('30000000-0000-4000-a000-000000000003','published')$q$,'23514');
insert into storage.objects(bucket_id,name) values('property-private','30000000-0000-4000-a000-000000000003/document.pdf');
select test.assert((select count(*)=1 from storage.objects),'admin sees private documents');
insert into public.property_documents(id,property_id,object_key,kind) values
 ('40000000-0000-4000-a000-000000000003','30000000-0000-4000-a000-000000000003','30000000-0000-4000-a000-000000000003/document.pdf','authorization');
insert into public.property_authorizations(property_id,document_id,verified_by,starts_at,expires_at) values
 ('30000000-0000-4000-a000-000000000003','40000000-0000-4000-a000-000000000003','00000000-0000-4000-a000-000000000002',now()-interval '1 day',now()+interval '1 day');
select public.transition_property('30000000-0000-4000-a000-000000000003','published');
select test.assert((select count(*)=3 from public.property_status_history where property_id='30000000-0000-4000-a000-000000000003'),'transactional status history');
select test.assert((select count(*)>0 from public.audit_logs where entity='properties'),'audit written');
select public.approve_property_media((select id from public.media where provider_id='test-provider'),
 '/public/properties/30000000-0000-4000-a000-000000000003/photo.webp');
select public.publish_article((select id from public.articles where slug='test-editor'),true);

set local role anon;
select test.assert(public.search_public_properties('{"min":3000000}','satilik')->>'total'='1','matching approved property');
select test.assert(public.search_public_properties('{}','kiralik')->>'total'='0','collection restriction');
select test.assert(public.search_public_properties('{}',null,'detail','test-property-3')::text like '%photo.webp%','approved image available');
select test.assert(public.search_public_properties()::text not like '%30000000-0000-4000-a000-000000000003/document.pdf%' and public.search_public_properties()::text not like '%/staging/%','private references never serialized');
select test.assert((select count(*)=0 from storage.objects),'anon sees no document objects');
select test.assert((select count(title)=1 from public.articles),'approved article is public');
select test.denied('select author_id from public.articles');

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-a000-000000000002';
update public.property_authorizations set revoked_at=now() where property_id='30000000-0000-4000-a000-000000000003';
select test.assert(public.search_public_properties()->>'total'='0','revocation hides without status change');
set local request.jwt.claim.sub='00000000-0000-4000-a000-000000000001';
select test.denied($q$select public.set_staff_access('00000000-0000-4000-a000-000000000001','x','admin',true)$q$,'23514');
rollback;
