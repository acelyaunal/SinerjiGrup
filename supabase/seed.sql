-- Local reset seed. This sample remains a draft and is explicitly excluded by public queries.
insert into public.properties(slug,reference,title,description,type_id,kind,deal,district_id,price,gross_area,is_demo)
select 'veritabani-demo-daire','DB-DEMO-001','Veritabanı demo dairesi','Yalnızca yerel geliştirme örneği.',
  t.id,t.kind,'Satılık',d.id,1000000,85,true
from public.property_types t cross join public.districts d join public.cities c on c.id=d.city_id
where t.slug='daire' and d.slug='merkez' and c.slug='sinop'
on conflict(slug) do nothing;
