# CODEX GÖREVİ — SİNERJİ GROUP / SİNOP 9 İLÇE GÖRSELLİ BÖLGE REHBERLERİ

Bu ZIP'i açıp proje köküne `research/sinop-ilce-icerikleri/` olarak yerleştir. Kod yazmadan önce `README.md`, `04_YAPISAL_VERI/ilceler.json`, `04_YAPISAL_VERI/yemekler.json` ve `05_KAYNAKLAR_VE_LISANSLAR/` dosyalarını oku.

## Tasarım hedefi
Sinerji Group'un mevcut web sitesindeki kaliteli, minimal **lacivert – altın – saf beyaz** tasarım diline sadık kalarak Sinop Merkez dahil 9 ilçe için ayrıntılı, profesyonel, erişilebilir, SEO-uyumlu ve mobil öncelikli sayfalar oluştur. Mevcut proje teknoloji yığınını ve route yapısını koru. Gereksiz bağımlılık kurma. Eski içerikleri incele; çakışmaları denetle.

## Sayfa yapısı — hepsi aynı şablon ama farklı içerik
1. Ortak header; breadcrumb `Ana Sayfa / Bölgeler / [İlçe]`.
2. Her ilçede **gerçek ilçe fotoğrafı bulunduğunda** geniş ama ölçülü (desktop ~350–450px) fotoğraf hero, karanlık okunabilir degrade, ilçe adı, özgün bir cümle. Fotoğraf yoksa `03_GORSELLER/ORIJINAL_SVG_KAPAKLAR/` içindeki dürüstçe temsili grafik kullanılabilir; bu hiçbir zaman gerçek manzara gibi tanıtılmayacak.
3. Beyaz, temiz alan: `Genel bakış`, `Tarihçe`, `Gezilecek Yerler`, `Yöresel Lezzetler`, `Yaşam ve Ulaşım`, `Gayrimenkul Kontrolü`, `İlanlar`. Yapışkan tab bar gerekiyorsa erişilebilir ve kompakt olsun.
4. Tarihçe: zaman çizgisi veya ölçülü bloklar, gerçek kaynağıyla.
5. Gezilecek yerler: 2–4 sütuna uygun gerçek fotoğraf ve kısa bilgi kartları; gerçek fotoğraf yoksa boş bir fotoğraf tahmin etme, orijinal SVG ikon kullan.
6. Yöresel lezzetler: Gerçek mutfak görseli, kapsam etiketi (`Bu ilçeye özgü` / `Sinop geneli`) ve açıklama. Özellikle **Boyabat sırık kebabı** ilçe özgü tescilli; diğerlerini kaynağı desteklemeden tek ilçeye mal etme.
7. Yaşam–ulaşım: bölgeye özgü gözlemler ve doğrulanabilir kaynağa dayalı bilgi. Kesin sürüş süresi ve fiyat uydurma.
8. Gayrimenkul kontrolü: pratik ama yasal/finansal kesin hüküm vermeyen tarafsız kontrol listesi.
9. İlanlar: gerçek veri kaynağından gelen mevcut ilanları filtrele. İlan yoksa `Bu ilçede şu anda yayımlanmış ilan bulunmuyor` mesajı ile tüm portföy bağlantısı göster. **Örnek ilan ve fiyat uydurma**.
10. Görsel atıf altyazıları ve kaynak sayfası; mevcut global footer ile tamamla.

## Bilgi ve doğruluk
- 9 veri kaydını ve her ilçenin MD dosyasını temel al; alan adlarını ve URL'leri mevcut projeyle uyumlu eşle.
- Resmî kaynakların tarihçe, tarihî eser, ilçe isimleri ve yöresel yemek kapsamını aynen koru; genişletirken yeni güvenilir kaynak getir.
- Bir rivayeti kesin tarihsel gerçek gibi yazma.
- Eski nüfus/yüzölçümü bilgilerini güncel gibi gösterme.
- Resmî kaynaklarda bulunmayan yemek/fotoğraf eşleştirmelerini üretme.
- Turistik mekânların açılış saati, giriş ücreti, erişim durumu ve ulaşım süreleri hakkında doğrulanmamış kesin bilgi ekleme.
- Görseldeki kişi/yer veya ilçe aidiyeti doğrulanmadıkça doğru fotoğrafmiş gibi kullanma.

## Fotoğraf lisansları — zorunlu
`04_YAPISAL_VERI/gorsel_manifest.json` içindeki Wikimedia Commons kaynaklarını kullan.
İnternet varsa `python3 research/sinop-ilce-icerikleri/03_GORSELLER/fotograflari_indir.py` komutunu dene. Başarısızsa fotoğrafın olmadığını açıkça raporla, rasgele fotoğraf üretme.
Dosya lisansını ve fotoğrafın temsil ettiği yeri Wikimedia Commons'tan doğrula; `see-source` olanları teyit etmeden kullanma.
Her kullanılan fotoğrafa yazar, kaynak URL, lisans URL, değişiklik/kırpma notu ekle. CC BY-SA koşullarına uy.

## Mimari & kod uygulaması
- Uygun sayfa konumunu mevcut router'dan belirle: örnek `/bolgeler/gerze`, `/bolgeler/sinop-merkez`.
- Tek paylaşılan DistrictGuidePage, SectionHeading, PlaceCard, CuisineCard, DistrictTabBar, DistrictListingSection vb. bileşenler oluştur.
- İçeriği JSON/datalayer üzerinden getir; markdownları kaynak izleme için sakla. Farklı ilçelerde aynı tema ama **farklı ilçe kimliği** ortaya çıksın.
- Önceden onaylanan footer, nav, buton, tipografi ve saf beyaz zemin sistemini koru. Aşırı dekor, rastgele turuncu tonları, aşırı iç içe kartlar, sahte istatistik ve yapay zekâ görünümlü stok kişiler kullanma.
- Tüm cihazlarda temiz hiyerarşi: 1440/1024/768/390/360 px. Fotoğrafları lazy-load et; LCP hero için optimize edilmiş `<picture>`/`Image` bileşeni kullan.
- İlçe bazlı sayfa başlığı ve description, canonical, JSON-LD BreadcrumbList; uygun içerik için Place ve TouristAttraction şemaları sadece doğrulanmış alanlarla.
- Mutlak trafik, değer artışı ve getiri vaadi yazma.

## Son kontrol
- 9 ilçenin de sayfası, bölge liste sayfası ve bağlantıları çalışsın.
- Tarihçe/gezilecek yerler/yemekler gerçekten doğru ilçe için mi kontrol et.
- Fotoğraf ve lisans eşleşmelerini raporla.
- Typecheck, lint, build ve mevcut testleri çalıştır.
- Değiştirilen dosyaları, yayına alınan kaynakları, fotoğraf izin durumlarını, engelleri ve eksikleri son raporda belirt.

**Önemli:** Bu bir içerik + gerçek kod uygulama görevidir. Sadece yeni mockup veya tasarım önerisi sunma; mevcut projeye güvenilir içeriği entegre et, çalışır sonuç üret. Kullanıcıdan yeni bilgi istemeden mevcut materyalle ilerle; erişemediğin veri alanları için kesin iddia yerine dürüst eksik durumunu göster.
