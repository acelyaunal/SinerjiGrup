begin;
select test.assert(public.crm_public_notice() is null,'public intake is disabled without approved notice and key');
insert into app_private.crm_intake_key values(true,'local-crm-test-secret-not-a-deployment-key');
insert into app_private.crm_notices(version,notice,marketing_label,marketing_text,approved_at,active)
 values('local-test-v1','Synthetic notice used only in SQL tests.','Test optional permission','Synthetic permission text.',now(),true);
insert into auth.users(id) values
 ('51000000-0000-4000-a000-000000000001'),('51000000-0000-4000-a000-000000000002'),
 ('51000000-0000-4000-a000-000000000003'),('51000000-0000-4000-a000-000000000004');
insert into public.profiles(id,display_name,role) values
 ('51000000-0000-4000-a000-000000000001','Test Admin','admin'),
 ('51000000-0000-4000-a000-000000000002','Test Consultant','consultant'),
 ('51000000-0000-4000-a000-000000000003','Test Other Consultant','consultant'),
 ('51000000-0000-4000-a000-000000000004','Test Super','super_admin');

-- Sign exactly the text submitted to the RPC, just as the application does.
with samples as (
  select jsonb_build_object('name','Test Customer','email','customer@example.test','message','Consultation appointment','version','local-test-v1',
    'channel','contact','marketing',n=2,'nonce',gen_random_uuid(),'bucket',repeat('a',64),
    'at',floor(extract(epoch from now()))::bigint)::text as payload,n
  from generate_series(1,3) n
)
select payload as payload,encode(extensions.hmac(payload,'local-crm-test-secret-not-a-deployment-key','sha256'),'hex') as signature
from samples where n=1 \gset
with sample as (
 select (:'payload'::jsonb || jsonb_build_object('marketing',true,'nonce',gen_random_uuid()))::text as payload
)
select payload as second_payload,encode(extensions.hmac(payload,'local-crm-test-secret-not-a-deployment-key','sha256'),'hex') as second_signature from sample \gset
with sample as (
 select (:'payload'::jsonb || jsonb_build_object('property','veritabani-demo-daire','channel','inquiry','nonce',gen_random_uuid()))::text as payload
)
select payload as property_payload,encode(extensions.hmac(payload,'local-crm-test-secret-not-a-deployment-key','sha256'),'hex') as property_signature from sample \gset

set local role anon;
select test.assert(public.crm_public_notice()->>'version'='local-test-v1','only approved public notice is returned');
select test.assert(public.crm_submit_public(:'payload',repeat('0',64)) is null,'forged payload rejected');
select test.assert(public.crm_submit_public(:'property_payload',:'property_signature') is null,'unpublished property never linked by public intake');
select public.crm_submit_public(:'payload',:'signature') as inquiry \gset
select test.assert(public.crm_submit_public(:'payload',:'signature') is null,'nonce replay rejected');
select public.crm_submit_public(:'second_payload',:'second_signature') as second_inquiry \gset
select test.denied('select * from public.crm_permissions');
select test.denied('select * from public.customers');
select test.denied('select * from app_private.crm_intake_key');
select test.denied($q$select public.crm_move_lead('10000000-0000-4000-a000-000000000001','completed')$q$);

set local role authenticated;
set local request.jwt.claim.sub='51000000-0000-4000-a000-000000000001';
select customer_id as client_id from public.leads where id=:'inquiry' \gset
select test.assert((select count(*)=2 from public.leads where customer_id=:'client_id'),'duplicate exact unassigned identity reused');
select test.assert((select not marketing_opt_in from public.crm_permissions where lead_id=:'inquiry'),'service without optional consent succeeds');
select test.assert((select marketing_opt_in from public.crm_permissions where lead_id=:'second_inquiry'),'optional permission stored separately');
select test.assert((public.crm_lead_page(p_unassigned=>true)->>'count')::int=2,'inbox can be filtered for unassigned requests');
select public.assign_customer(:'client_id','51000000-0000-4000-a000-000000000002');
select test.assert((jsonb_array_length(public.crm_export_customers()))=1,'admin can export restricted columns');
select test.assert((select count(*)=1 from public.audit_logs where entity='crm_csv_export'),'export audit records only metadata');
select test.assert(public.crm_verify_referral('Test source','Reference-only external check'),'admin registers externally verified referral');

set local request.jwt.claim.sub='51000000-0000-4000-a000-000000000003';
select test.assert((public.crm_lead_page()->>'count')::int=0,'other consultant cannot view inquiry');
select test.assert(not public.crm_move_lead(:'inquiry','lost'),'other consultant cannot mutate inquiry');
select test.assert(not public.crm_followup(:'client_id','Blocked',now()+interval '1 day'),'other consultant cannot add a task');
select test.assert(public.crm_export_customers() is null,'consultant cannot export');

set local request.jwt.claim.sub='51000000-0000-4000-a000-000000000002';
select test.assert((public.crm_lead_page()->>'count')::int=2,'assigned consultant can see inbound inquiry');
select test.assert(public.crm_move_lead(:'inquiry','contacted'),'can move pipeline');
insert into public.customer_activities(customer_id,kind,body) values(:'client_id','call','Initial contact recorded.');
select test.assert(public.crm_followup(:'client_id','Follow-up call',now()+interval '1 day'),'assigned consultant can add follow-up');
select id as task_id from public.crm_followups where customer_id=:'client_id' \gset
select test.assert(public.crm_finish_followup(:'task_id'),'follow-up can be completed');
select test.assert(public.crm_schedule(:'inquiry',now()+interval '2 days',now()+interval '2 days 1 hour'),'appointment and pipeline transaction');
select test.denied(format('select public.crm_schedule(%L,now()+interval ''2 days 30 minutes'',now()+interval ''2 days 90 minutes'')',:'second_inquiry'),'23514');
select test.assert((select stage='appointment' and state='open' from public.leads where id=:'inquiry'),'appointment advanced stage');
select test.assert(public.crm_move_lead(:'inquiry','completed'),'outcome recorded');
select test.assert(public.crm_withdraw_marketing(:'client_id'),'marketing choice can be withdrawn');
select test.assert((select marketing_withdrawn_at is not null from public.crm_permissions where lead_id=:'second_inquiry'),'withdrawal keeps original evidence');

set local request.jwt.claim.sub='51000000-0000-4000-a000-000000000001';
select test.assert(public.crm_set_retention(:'client_id',current_date,true),'admin manages retention');
select test.assert(not public.crm_erase_customer(:'client_id'),'admin cannot execute erasure');
set local request.jwt.claim.sub='51000000-0000-4000-a000-000000000004';
select test.assert(not public.crm_erase_customer(:'client_id'),'hold blocks erasure');
select test.assert(public.crm_set_retention(:'client_id',current_date,false),'hold can be released');
select test.assert(public.crm_erase_customer(:'client_id'),'super admin can erase eligible customer');
select test.assert((select count(*)=0 from public.customers),'customer erased');
select test.assert((select count(*)=0 from public.crm_permissions),'related permissions erased');

reset role;
alter table public.leads add constraint qa_reject_failed_message check(message<>'Synthetic failed write');
do $$
declare
  base jsonb := jsonb_build_object('name','Local Test','email','other@example.test','message','Synthetic valid request',
    'version','local-test-v1','marketing',false,'bucket',repeat('d',64),
    'at',floor(extract(epoch from now()))::bigint);
  content text; signature text; channel text; counter int;
begin
  foreach channel in array array['consultation','owner'] loop
    content := (base || jsonb_build_object('channel',channel,'nonce',gen_random_uuid()))::text;
    signature := encode(extensions.hmac(content,'local-crm-test-secret-not-a-deployment-key','sha256'),'hex');
    perform test.assert(public.crm_submit_public(content,signature) is not null,'signed channel accepted');
  end loop;
  for counter in 3..5 loop
    content := (base || jsonb_build_object('channel','contact','nonce',gen_random_uuid()))::text;
    signature := encode(extensions.hmac(content,'local-crm-test-secret-not-a-deployment-key','sha256'),'hex');
    perform test.assert((public.crm_submit_public(content,signature) is not null)=(counter<=4),'email quota enforced');
  end loop;
  content := (base || jsonb_build_object('channel','contact','email','invalid','nonce',gen_random_uuid()))::text;
  signature := encode(extensions.hmac(content,'local-crm-test-secret-not-a-deployment-key','sha256'),'hex');
  perform test.assert(public.crm_submit_public(content,signature) is null,'invalid email rejected');
  content := (base || jsonb_build_object('channel','contact','email','fail@example.test','message','Synthetic failed write','nonce',gen_random_uuid()))::text;
  signature := encode(extensions.hmac(content,'local-crm-test-secret-not-a-deployment-key','sha256'),'hex');
  begin
    perform public.crm_submit_public(content,signature);
    raise exception 'expected constraint rejection';
  exception when check_violation then null;
  end;
  perform test.assert(not exists(select 1 from public.customers where email='fail@example.test'),'failed lead rolls back customer');
  perform test.assert((select count(*) from public.leads where intake_channel in ('consultation','owner'))=2,'channel classifications retained');
end $$;
rollback;
