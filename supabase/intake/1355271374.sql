-- Reviewed intake executed explicitly by a database operator. Never run as a migration.
-- Kaynak ilan tarihi 05.12.2026. Turan Yılmaz için danışman hesabı eşleştirmesi teyit bekliyor.
-- Özel TKGM kayıtları yalnızca yerel önizlemede tutulur.
begin;

do $$
declare
  district_key uuid;
  locality_key uuid;
  category_key uuid;
  property_key uuid;
  listing_slug constant text := 'sinop-gelincik-satilik-arsa-1355271374';
  listing_ref constant text := '1355271374';
begin
  select d.id into strict district_key from public.districts d join public.cities c on c.id = d.city_id
    where d.slug = 'merkez' and c.slug = 'sinop';
  select id into strict category_key from public.property_types where slug = 'arsa' and kind = 'land';

  if exists (select 1 from public.properties where reference = listing_ref and slug = listing_slug) then return; end if;

  insert into public.neighborhoods (district_id, name, slug)
    values (district_key, 'Gelincik Mahallesi', 'gelincik')
    on conflict do nothing;
  select id into strict locality_key from public.neighborhoods where district_id = district_key
    and (slug = 'gelincik' or name = 'Gelincik Mahallesi');

  insert into public.properties (
    slug, reference, title, description, type_id, kind, deal, district_id, neighborhood_id,
    status, price, gross_area, zoning, road_access
  ) values (
    listing_slug, listing_ref, 'Sinop Gelincik Mahallesi’nde satılık köşe arsa',
    'Sinop Merkez, Gelincik Mahallesi’ndeki köşe arsanın tapu alanı TKGM ekranında 440,09 m² olarak görünüyor. Kaynak ilanda 440 m² ve 28.409 TL/m² belirtiliyor. Satıcı araç takasını değerlendirebilir. İlandaki konut imarı, 0,35 emsal, 21,50 m gabari ve kat bilgisi güncel belediye imar belgesiyle, krediye uygunluk ise bankayla teyit edilmeli.',
    category_key, 'land', 'Satılık', district_key, locality_key, 'draft', 12500000, 440.09, 'Konut', true
  )
  on conflict (reference) do nothing returning id into property_key;

  if property_key is null then
    if exists (select 1 from public.properties where reference = listing_ref and slug = listing_slug) then return; end if;
    raise exception 'İlan referansı farklı bir kayda ait. Mevcut kaydı inceleyin.';
  end if;

  insert into public.property_features (property_id, label)
    select property_key, label from unnest(array[
      'Müstakil tapu', 'Köşe parsel', 'Yolu açılmış', 'Elektrik', 'Su', 'Telefon altyapısı',
      'Doğalgaz', 'Kanalizasyon', 'Ana yola yakın', 'Denize yakın', 'Havaalanına yakın',
      'Toplu ulaşıma yakın', 'Şehir manzarası', 'Deniz manzarası', 'Doğa manzarası',
      'Boğaz manzarası (ilan beyanı, teyit bekliyor)', 'Araç takası değerlendirilebilir'
    ]) as features(label);
end $$;

commit;
