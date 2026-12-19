-- PostgreSQL-only test harness. Supabase provides these roles and auth objects in deployment.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to anon,authenticated;
grant execute on function auth.uid() to anon,authenticated;

create schema test;
grant usage on schema test to anon,authenticated;
create function test.assert(ok boolean, message text) returns void language plpgsql as $$
begin
  if ok is distinct from true then raise exception 'Assertion failed: %',message; end if;
end $$;
create function test.denied(command text, expected text default '42501') returns void language plpgsql as $$
begin
  execute command;
  raise exception 'Expected SQLSTATE % from %',expected,command;
exception when others then
  if sqlstate <> expected then raise; end if;
end $$;

-- Minimal Storage schema contract for bucket/policy tests.
create schema storage;
create table storage.buckets (
  id text primary key,name text not null,public boolean not null,
  file_size_limit bigint,allowed_mime_types text[]
);
create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text references storage.buckets(id),name text not null);
alter table storage.objects enable row level security;
grant usage on schema storage to anon,authenticated;
grant select,insert,update,delete on storage.objects to anon,authenticated;
create role service_role nologin bypassrls;
