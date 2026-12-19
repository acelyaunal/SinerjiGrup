-- Reviewed intake executed explicitly by a database operator. Never run as a migration.
begin;

do $$
declare
  district_key uuid;
  locality_key uuid;
  category_key uuid;
  property_key uuid;
  listing_slug constant text := 'sinop-kefevi-satilik-daire-1352829950';
  listing_ref constant text := '1352829950';
begin
  select d.id into strict district_key from public.districts d join public.cities c on c.id = d.city_id
    where d.slug = 'merkez' and c.slug = 'sinop';
  select id into strict category_key from public.property_types where slug = 'daire' and kind = 'residential';

  if exists (select 1 from public.properties where reference = listing_ref and slug = listing_slug) then return; end if;

  insert into public.neighborhoods (district_id, name, slug)
    values (district_key, 'Kefevi Mahallesi', 'kefevi')
    on conflict do nothing;
  select id into strict locality_key from public.neighborhoods where district_id = district_key
    and (slug = 'kefevi' or name = 'Kefevi Mahallesi');

  insert into public.properties (
    slug, reference, title, description, type_id, kind, deal, district_id, neighborhood_id,
    status, price, gross_area, net_area, rooms, heating, furnished
  ) values (
    listing_slug, listing_ref, 'Sinop Kefevi Mahallesi’nde satılık 1+1 daire',
    'Sinop Merkez, Kefevi Mahallesi’nde yüksek girişte bulunan 1+1 daire. Salon ile mutfak ayrıdır. Dairede bir oda, geniş bir hol, balkon ve doğalgazlı kombi bulunur. Kaynak ilanın özellik tablosunda 80 m² brüt ve 70 m² net alan belirtilmiştir. Kaynak açıklamasına göre okullar, marketler, pazar ve kamu kurumları yürüme mesafesindedir.',
    category_key, 'residential', 'Satılık', district_key, locality_key, 'draft', 3500000, 80, 70, '1+1', 'Doğalgaz', false
  )
  on conflict (reference) do nothing returning id into property_key;

  if property_key is null then
    if exists (select 1 from public.properties where reference = listing_ref and slug = listing_slug) then return; end if;
    raise exception 'İlan referansı farklı bir kayda ait. Mevcut kaydı inceleyin.';
  end if;

  insert into public.property_features (property_id, label)
    select property_key, label from unnest(array[
      'Yüksek giriş', 'Bina yaşı 16–20', '5 katlı bina', '1 banyo', 'Kapalı mutfak',
      'Balkon', 'Asansör yok', 'Açık otopark', 'Boş', 'Site içinde değil',
      'Aidat 200 TL (kaynak ilan)', 'Kat mülkiyetli', 'Emlak ofisinden', 'Takas yok'
    ]) as features(label);
end $$;

commit;
