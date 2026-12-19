begin;
create schema app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to authenticated;
create type public.staff_role as enum ('super_admin','admin','consultant','content_editor');
create type public.publication_status as enum ('draft','pending_verification','published','archived');
create type public.property_status as enum ('draft','pending-verification','published','reserved','sold','rented','archived');
create type public.property_kind as enum ('residential','commercial','land');
create type public.property_deal as enum ('Satılık','Kiralık');
create type public.lead_kind as enum ('consultation','service','property_owner','viewing','property_information');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 120),
  role public.staff_role not null,
  active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.consultants (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete restrict,
  public_name text not null check (length(public_name) between 1 and 120),
  business_phone text check (business_phone ~ '^\+[1-9][0-9]{7,14}$'),
  business_whatsapp text check (business_whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  public_approved boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.cities (
  id uuid primary key default gen_random_uuid(), name text not null unique,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.districts (
  id uuid primary key default gen_random_uuid(), city_id uuid not null references public.cities(id),
  name text not null, slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  unique (city_id, slug), unique (city_id, name),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.neighborhoods (
  id uuid primary key default gen_random_uuid(), district_id uuid not null references public.districts(id),
  name text not null, slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  unique (district_id, slug), unique (district_id, name), unique (id, district_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.property_types (
  id uuid primary key default gen_random_uuid(), name text not null unique,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  
  kind public.property_kind not null, unique (id, kind),
  check ((kind='residential' and name in ('Daire','Müstakil ev','Villa'))
    or (kind='commercial' and name in ('Ticari gayrimenkul','İşyeri','Bina'))
    or (kind='land' and name in ('Arsa','Tarla'))),

  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) <= 64 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  reference text not null unique check (length(reference) between 1 and 40),
  title text not null check (length(title) between 1 and 160),
  description text not null check (length(description) between 1 and 12000),
  type_id uuid not null, kind public.property_kind not null,
  deal public.property_deal not null,
  district_id uuid not null references public.districts(id),
  neighborhood_id uuid,
  consultant_id uuid references public.consultants(id),
  status public.property_status not null default 'draft',
  published_at timestamptz, approved_at timestamptz, approved_by uuid references public.profiles(id),
  is_demo boolean not null default false, featured boolean not null default false,
  show_district_map boolean not null default false,
  price numeric(14,2) not null check (price > 0), gross_area numeric(12,2) not null check (gross_area > 0),
  net_area numeric(12,2) check (net_area > 0 and net_area <= gross_area),
  rooms text check (rooms in ('1+0','1+1','2+1','3+1','4+1','5+1','6+1','7+1','8+1')),
  building_age smallint check (building_age >= 0), floor smallint check (floor between -30 and 300),
  heating text check (heating in ('Doğalgaz','Merkezi','Isı pompası','Klima','Soba','Yok')),
  furnished boolean, zoning text check (zoning in ('Konut','Ticari','Tarım','İmarsız')),
  road_access boolean, usage text check (length(usage) <= 120), frontage numeric(10,2) check (frontage >= 0),
  foreign key (type_id,kind) references public.property_types(id,kind),
  foreign key (neighborhood_id,district_id) references public.neighborhoods(id,district_id),
  check ((kind = 'residential' or rooms is null) and (kind = 'commercial' or (usage is null and frontage is null))),
  check (kind = 'land' or (zoning is null and road_access is null)),
  check (kind <> 'land' or (net_area is null and building_age is null and floor is null and heating is null and furnished is null)),
  check (status not in ('published','reserved','sold','rented') or (published_at is not null and approved_at is not null and approved_by is not null)),
  check ((status <> 'sold' or deal = 'Satılık') and (status <> 'rented' or deal = 'Kiralık')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.media (
  id uuid primary key default gen_random_uuid(),
  provider_id text not null unique,
  storage_path text not null unique check (storage_path ~ '^/[a-zA-Z0-9/_-]+\.[a-zA-Z0-9]+$' and storage_path !~ '//'),
  mime text not null check (mime in ('image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','text/vtt')),
  byte_size bigint not null check (byte_size between 1 and 100000000),
  public_path text unique check (public_path ~ '^/public/[a-zA-Z0-9/_-]+\.[a-zA-Z0-9]+$' and public_path !~ '//'),
  reviewed_at timestamptz, reviewed_by uuid references public.profiles(id),
  created_by uuid references public.profiles(id),
  check (public_path is null or (reviewed_at is not null and reviewed_by is not null)),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.property_images (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id) on delete cascade,
  media_id uuid not null references public.media(id), position int not null default 0 check (position >= 0),
  purpose text not null default 'gallery' check (purpose in ('gallery','floor_plan','video','captions')),
  alt text not null default '' check (length(alt) <= 300), caption text check (length(caption) <= 400),
  unique (property_id, purpose, position), unique (property_id, media_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.property_features (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id) on delete cascade,
  label text not null check (length(label) between 1 and 100), unique (property_id,label),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.property_documents (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id) on delete cascade,
  object_key text not null unique check (object_key ~ '^[A-Za-z0-9/_-]+\.[A-Za-z0-9]+$' and object_key !~ '//' and starts_with(object_key,property_id::text || '/')),
  kind text not null check (kind in ('authorization','due_diligence')),
  unique (id,property_id,kind),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.property_authorizations (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id) on delete cascade,
  document_id uuid not null, document_kind text generated always as ('authorization'::text) stored,
  verified_by uuid not null references public.profiles(id), verified_at timestamptz not null default now(),
  starts_at timestamptz not null, expires_at timestamptz not null, revoked_at timestamptz,
  check (expires_at > starts_at),
  foreign key (document_id,property_id,document_kind) references public.property_documents(id,property_id,kind),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.property_status_history (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id),
  actor_id uuid references public.profiles(id) on delete set null,
  from_status public.property_status, to_status public.property_status not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  assigned_to uuid references public.profiles(id), name text not null check (length(name) between 1 and 120),
  email text check (length(email) <= 254), phone text check (length(phone) <= 30),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  property_id uuid references public.properties(id),
  kind public.lead_kind not null,
  message text check (length(message) <= 4000),
  state text not null default 'new' check (state in ('new','open','closed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.appointments (
  id uuid primary key default gen_random_uuid(), lead_id uuid not null references public.leads(id),
  starts_at timestamptz not null, ends_at timestamptz not null,
  state text not null default 'scheduled' check (state in ('scheduled','completed','cancelled')),
  check (ends_at > starts_at),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.customer_activities (
  id uuid primary key default gen_random_uuid(), customer_id uuid not null references public.customers(id),
  actor_id uuid default auth.uid() references public.profiles(id),
  kind text not null check (kind in ('note','call','email','meeting')),
  body text not null check (length(body) between 1 and 4000),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.article_categories (
  id uuid primary key default gen_random_uuid(), name text not null unique,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.article_categories(id), district_id uuid references public.districts(id),
  author_id uuid default auth.uid() references public.profiles(id),
  kind text not null check (kind in ('article','regional_guide','market_report')),
  slug text not null unique check (length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(title) between 1 and 160), body text not null check (length(body) between 1 and 100000),
  status public.publication_status not null default 'draft', published_at timestamptz,
  check (status <> 'published' or published_at is not null),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.site_settings (
  id uuid primary key default gen_random_uuid(), key text not null unique check (key ~ '^[a-z][a-z0-9_]{0,63}$'),
  value jsonb not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.seo_metadata (
  id uuid primary key default gen_random_uuid(), property_id uuid unique references public.properties(id) on delete cascade,
  article_id uuid unique references public.articles(id) on delete cascade,
  title text check (length(title) <= 160), description text check (length(description) <= 320),
  check (num_nonnulls(property_id,article_id) = 1),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.redirects (
  id uuid primary key default gen_random_uuid(), source_path text not null unique,
  destination_path text not null, enabled boolean not null default false,
  check (source_path <> destination_path and source_path ~ '^/[a-zA-Z0-9/_-]*$' and destination_path ~ '^/[a-zA-Z0-9/_-]*$'
     and source_path !~ '//' and destination_path !~ '//'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid, entity text not null, entity_id uuid not null,
  operation text not null check (operation in ('INSERT','UPDATE','DELETE')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create index properties_public_new on public.properties (published_at desc,slug) where status in ('published','reserved','sold','rented') and not is_demo;
create index properties_public_deal_price on public.properties(deal,price,slug) where status in ('published','reserved','sold','rented') and not is_demo;
create index properties_public_area on public.properties(gross_area desc,slug) where status in ('published','reserved','sold','rented') and not is_demo;
create index properties_type_location on public.properties(type_id,district_id,neighborhood_id);
create index properties_district on public.properties(district_id,neighborhood_id);
create index properties_consultant on public.properties(consultant_id);
create index property_images_media on public.property_images(media_id);
create index property_authorizations_active on public.property_authorizations(property_id,expires_at) where revoked_at is null;
create index property_authorizations_document on public.property_authorizations(document_id);
create index property_status_history_lookup on public.property_status_history(property_id,created_at desc);
create index customers_assignment on public.customers(assigned_to);
create index leads_customer on public.leads(customer_id,created_at desc);
create index leads_property on public.leads(property_id);
create index appointments_lead on public.appointments(lead_id,starts_at);
create index customer_activities_lookup on public.customer_activities(customer_id,created_at desc);
create index articles_public_lookup on public.articles(kind,published_at desc) where status = 'published';
create index audit_entity_timeline on public.audit_logs(entity,entity_id,created_at desc);

create function app_private.touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end $$;
create function app_private.audit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs(actor_id,entity,entity_id,operation)
  values (auth.uid(),tg_table_name,case when tg_op = 'DELETE' then old.id else new.id end,tg_op);
  return null;
end $$;
create function app_private.property_history() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.property_status_history(property_id,actor_id,to_status)
    values(new.id,auth.uid(),new.status);
  elsif old.status is distinct from new.status then
    insert into public.property_status_history(property_id,actor_id,from_status,to_status)
    values(new.id,auth.uid(),old.status,new.status);
  end if;
  return null;
end $$;
create trigger property_history after insert or update of status on public.properties for each row execute function app_private.property_history();

do $$
declare name text;
begin
  foreach name in array array['profiles','consultants','cities','districts','neighborhoods','property_types','properties','media','property_images','property_features','property_documents','property_authorizations','property_status_history','customers','leads','appointments','customer_activities','article_categories','articles','site_settings','seo_metadata','redirects','audit_logs'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from public, anon, authenticated', name);
    if name not in ('audit_logs','property_status_history') then
      execute format('create trigger touch before update on public.%I for each row execute function app_private.touch()', name);
      execute format('create trigger audit after insert or update or delete on public.%I for each row execute function app_private.audit()', name);
    end if;
  end loop;
end $$;
revoke execute on all functions in schema app_private from public, anon, authenticated;

insert into public.cities(name,slug) values ('Sinop','sinop');
insert into public.districts(city_id,name,slug)
select c.id,d.name,d.slug from public.cities c cross join (values
 ('Merkez','merkez'),('Ayancık','ayancik'),('Boyabat','boyabat'),('Dikmen','dikmen'),('Durağan','duragan'),
 ('Erfelek','erfelek'),('Gerze','gerze'),('Saraydüzü','sarayduzu'),('Türkeli','turkeli')) d(name,slug) where c.slug='sinop';
insert into public.property_types(name,slug,kind) values
 ('Daire','daire','residential'),('Müstakil ev','mustakil-ev','residential'),('Villa','villa','residential'),
 ('Arsa','arsa','land'),('Tarla','tarla','land'),('Ticari gayrimenkul','ticari-gayrimenkul','commercial'),
 ('İşyeri','isyeri','commercial'),('Bina','bina','commercial');
commit;
