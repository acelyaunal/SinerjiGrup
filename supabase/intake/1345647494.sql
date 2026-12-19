-- Reviewed intake executed explicitly by a database operator. Never run as a migration.
begin;

do $$
declare
  district_key uuid;
  locality_key uuid;
  category_key uuid;
  property_key uuid;
  listing_slug constant text := 'sinop-samlioglu-satilik-tarla-1345647494';
  listing_ref constant text := '1345647494';
begin
  select d.id into strict district_key from public.districts d join public.cities c on c.id = d.city_id
    where d.slug = 'merkez' and c.slug = 'sinop';
  select id into strict category_key from public.property_types where slug = 'tarla' and kind = 'land';

  if exists (select 1 from public.properties where reference = listing_ref and slug = listing_slug) then return; end if;

  insert into public.neighborhoods (district_id, name, slug)
    values (district_key, 'Şamlıoğlu Köyü', 'samlioglu')
    on conflict do nothing;
  select id into strict locality_key from public.neighborhoods where district_id = district_key
    and (slug = 'samlioglu' or name = 'Şamlıoğlu Köyü');

  insert into public.properties (
    slug, reference, title, description, type_id, kind, deal, district_id, neighborhood_id,
    status, price, gross_area, road_access
  ) values (
    listing_slug, listing_ref, 'Sinop Şamlıoğlu Köyü’nde 6.029 m² satılık tarla',
    'Sinop’un Merkez ilçesine bağlı Şamlıoğlu Köyü’nde 6.029 m² satılık tarla. Köy yerleşimine ve ana yola yakın konumdadır. İlan bilgilerine göre tarlaya açılmış yoldan ulaşılır ve arazinin çevresi çitle çevrilidir. Taşınmaz müstakil tapulu olarak sunulmaktadır. Takas düşünülmemektedir.',
    category_key, 'land', 'Satılık', district_key, locality_key, 'draft', 2900000, 6029, true
  )
  on conflict (reference) do nothing returning id into property_key;

  if property_key is null then
    if exists (select 1 from public.properties where reference = listing_ref and slug = listing_slug) then return; end if;
    raise exception 'İlan referansı farklı bir kayda ait. Mevcut kaydı inceleyin.';
  end if;

  insert into public.property_features (property_id, label)
    select property_key, label from unnest(array[
      'Müstakil tapu', 'Yolu açılmış', 'Ana yola yakın', 'Köy yerleşimine yakın',
      'Çevresi çitle çevrili', 'Parselli', 'Doğa manzaralı', 'Takas yok'
    ]) as features(label);
end $$;

commit;
