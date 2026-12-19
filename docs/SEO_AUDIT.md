# Teknik SEO denetimi

## Bulgular ve düzeltmeler

| Öncelik | Bulgu | Uygulanan değişiklik |
| --- | --- | --- |
| Kritik | Kök metadata tüm genel sayfaları dizin dışı bırakıyordu. Üretim ve önizleme için ayrı yayın kararı yoktu. | Üretimde açık izin, HTTPS canonical alan adı ve doğru istek hostu gerekiyor. Diğer ortamlarda HTML ve HTTP dizin engeli, kapalı robots ve gizli sitemap uygulanıyor. Admin ve personel yanıtları özel kalıyor. |
| Yüksek | Sitemap ve robots uçları yoktu. | Sitemap onaylı genel veriden üretiliyor. 45.000 URL üzerinde sitemap dizinine geçiyor. Statik sayfalara doğrulanabilir değişiklik tarihi yoksa `lastmod` eklenmiyor. Veritabanı kayıtlarında düzenleme, görünür medya, özellik ve SEO güncelleme zamanları kullanılıyor. |
| Yüksek | Portföyün bütün sayfaları ilk sayfaya kanonikleniyordu. Bozuk sorgular ve sayfa sınırları eşdeğer sonuç verebiliyordu. | Temiz sayfalama kendine kanonik ve HTML bağlantılarıyla ilerliyor. Geçersiz ve sınır dışı sorgular 404 döner. Sonuç vermeyen geçerli filtreler portföy sayfasında boş durum gösterir ve noindex taşır. Portföyün yönlendirme düzeyindeki yükleme iskeleti, doğrulamadan önce HTTP 200 göndermemesi için kaldırıldı. Kampanya parametreleri canonical dışında kalıyor. |
| Yüksek | Genel URL’ler dağınık metadata taşıyordu. Yönetimdeki SEO alanları genel çıktıya bağlanmamıştı. | Merkezi Metadata API üreticisi başlık, açıklama, mutlak canonical, Open Graph ve X paylaşım kartını yönetiyor. Yayımdaki ilan ve editoryal kayıtların başlık ve açıklamaları yönetimden düzenlenebiliyor. |
| Yüksek | Slug düzenlemeleri eski URL’leri korumuyordu. Yönlendirme tablosu genel isteklerde kullanılmıyordu. | Güvenli site içi 308 yönetimi eklendi. Zincirler ve döngüler reddediliyor, etkin adres öncelikli, doğrulanmamış hedeflere yönlenilmiyor. İlan ve yazı/rapor slug değişiklikleri önceki yayımlanmış adresten alias üretiyor. Bölge canonical adresleri kayıt slug’ı yerine resmî ilçe ve mahalle slug’larını kullanıyor. |
| Orta | İşaretleme editoryal makalelerle sınırlıydı. | Ortak varlık kimlikleriyle Organization, WebSite, WebPage ve BreadcrumbList. Görünür içeriğe göre Person, Service, Article, BlogPosting, RealEstateListing ve Offer. Yerel işletme ve emlakçı türleri doğrulanmış şirket bilgileri ve yetki geldiğinde devreye girer. |
| Orta | İç bağlantı üzerinden keşfedilemeyen genel sayfalar için izleme yoktu. Editoryal arşiv ilk sonuçlarla sınırlıydı. | Sunucu taraflı arşiv sayfalaması ve bölge detayından mahalle bağlantıları eklendi. HTTP tarayıcısı sitemap ile bağlantı grafiğini karşılaştırır, yetim URL, kırık bağlantı, canonical, başlık, açıklama ve H1 hatalarını raporlar. |
| Orta | Satılmış ve kiralanmış ilanlar genel sonuçlara karışabiliyordu. | Geçmiş detay yalnızca verinin mevcut genel veri kuralları izin verdiği sürece erişilir, noindex/follow taşır ve güncel envantere ya da sitemap’e girmez. Yayından kaldırılan veya yetkisi kaybolan kayıt 404 döner. Gerçek eşdeğer içerik varsa amaca uygun 308 tanımlanabilir. |

## Dizin ve URL politikası

- Türkçe genel sayfaların kök dili `tr`. İlan adresleri küçük harf, kısa çizgi ve sayıyla yazılır. Next.js son eğik çizgiyi kök dışındaki adreslerden kaldırır. Yayın geçmişi bulunan ilanın referansı veritabanında sabit kalır.
- Temiz koleksiyonlar `/gayrimenkul`, `/gayrimenkul/satilik`, `/gayrimenkul/kiralik`, `/gayrimenkul/arsa-arazi` ve `/gayrimenkul/ticari`. Yalnız güncel ilan içeren koleksiyonlar dizine aday olur. İlan detayları kategorilerden standart bağlantıyla keşfedilir. Temiz `?sayfa=2` gibi sayfalar kendilerine kanoniklenir, sitemap'e ayrıntı sayfaları ile ilk koleksiyon adresi eklenir. Sayfa 1, sorgusuz adrese kanoniklenir.
- Geçerli filtre, alternatif sıralama, görünüm ve kullanıcı seçimi adresleri noindex/follow taşır. Filtre formu ve takip edilmeyen görünüm/filtreli sayfalama bağlantıları URL keşfini sınırlar. Üretim robots dosyası bu adresleri kapatmaz, botlar noindex yanıtını okuyabilir. Herhangi bir parametre yoluyla sınırsız indekslenebilir kombinasyon üretilmez. Log ve tarama istatistikleri artış gösterirse, önce kullanılan filtre ailelerini ölçün ve robots kuralı değişikliğinden önce noindex geçişini doğrulayın.
- Bilgi Merkezi, Bölgeler ve Hizmetler kendi içerikleriyle site haritasına girer. Teyit bekleyen kurumsal alt sayfalar noindex. Yayımlanmış içeriği bulunan editoryal arşivler ve detaylar genel indekse adaydır. Talep formları, taslaklar, personel, API ve PDF sitemap dışında kalır. İngilizce için ancak eşdeğer içerikler yayımlandığında karşılıklı, kendine referans veren hreflang eklenmeli.
- Fotoğraf varsa ilan veya yazıdaki doğrulanmış görsel sosyal kartta kullanılır. Genel sayfalarda lisanslı Sinop görseli kullanılır. Yapılandırılmış veri görünür fiyatı, konumu ve ilan referansını kullanır. Tam adres, derecelendirme veya lisans çıkarımı üretilmez. Schema.org doğrulaması tek başına arama zengin sonucu uygunluğu sağlamaz.

## İzleme ve yayın

1. Üretim alan adını `SITE_URL` ile tek HTTPS köküne bağlayın. Hazırlık ve önizleme ortamları barındırma erişim korumasında kalmalı. Alan adı alias ve HTTP yönlendirmelerini barındırmada aynı HTTPS canonical hostuna tek adımda ayarlayın. İçerikler, portföy yayın gereksinimleri ve aşağıdaki kontroller doğrulandıktan sonra üretimde `SEO_INDEXING=true` verin.
2. Google Search Console için DNS alan adı doğrulaması tercih edilebilir. HTML etiketi yöntemi için `SEO_GOOGLE_VERIFICATION`, Bing Webmaster Tools etiketi için `SEO_BING_VERIFICATION`. Her iki aracın sitemap bölümünden `/sitemap.xml` gönderin. Dizin raporunda gönderilen URL'leri, canonical seçimini ve dışlanan sayfaları izleyin. URL denetimine ana sayfa, koleksiyon, sayfalama, ilan ve yazıdan örnek alın.
3. IndexNow için `SEO_INDEXNOW_KEY` tanımlanır. Üretimde kökteki anahtar dosyasını doğrulayın. İncelenmiş yeni, güncellenmiş ya da kaldırılmış yolları satır başına bir yol içeren dosyaya yazın. `node --env-file=.env.local scripts/indexnow.mjs degisen-adresler.txt` yalnızca yetkili üretim yayınından sonra çalıştırılır. Google için sitemap ve Search Console kullanılır. Dağıtım veya bildirim otomatik tetiklenmez.
4. GA4 hazırlığı şirketin izin yönetimi ve veri akışı onayını gerektirir. Bu fazda ölçüm betiği eklenmedi. Onaylı CMP'de varsayılanı reddet, onaydan önce GA4 isteği göndermeyi engelle, onay geri çekilince ölçümü durdur. Telefon, e-posta, ad, başvuru/mesaj içeriği, müşteri kimliği ve sorgu dizgesi analitiğe taşınmamalı. Test tarayıcısında izin öncesi/sırası/sonrası ağ trafiği doğrulanmalı.
5. Yayında `node scripts/audit-seo.mjs --origin https://alan-adiniz` çalıştırın. Kırık veya döngüye giren yönlendirmeleri, yetim sitemap URL'lerini, yinelenen snippet alanlarını ve yanlış işaretlenmiş sayfaları yayın öncesinde inceleyin. Search Console tarama istatistikleri ve Bing raporlarını düzenli karşılaştırın. Schema Markup Validator ve uygun türlerde Google Rich Results Test kullanın.

## İçerik fırsatları

Arama kümeleri başlangıç hipotezidir. Hacim veya rekabet ölçümü yapılmadı.

| Hipotez | Önerilen hedef ve yayın şartı |
| --- | --- |
| Sinop emlak, Sinop gayrimenkul | Ana sayfa ve güncel, açıklamalı portföy dizini |
| Sinop satılık daire, Sinop kiralık daire | Satış ve kiralama koleksiyonları. Ayrı daire sayfası ancak düzenli yeterli portföy ve özgün yerel bilgiyle değerlendirilir. |
| Sinop satılık arsa | Arsa ve arazi koleksiyonu ve şirketçe incelenmiş arsa alım rehberi |
| Sinop gayrimenkul danışmanlığı | Onaylı hizmet tanımı, gerçek iş süreci ve doğrulanmış uzmanlık |
| Sinop finans danışmanlığı, Sinop yatırım fırsatları | Yasal kapsamı incelenmiş hizmet ve kaynaklı karar rehberi. Getiri vaadi veya düzenlenmiş yetki çıkarımı kullanılmaz. |
| İlçe ve mahalle sorguları | Sadece doğrulanmış faaliyet kapsamı, özgün saha bilgisi, lisanslı görseller ve incelenmiş editoryal içerik |

## Kalan işler

Canlı alan adı, mülk doğrulaması, şirketin yetki ve iletişim bilgileri, kamuya açık onaylı portföy, editoryal kapsam, arama motoru hesapları ve analitik izinleri bekleniyor. Sitemap ilk canlı portföy ve editoryal yayın sonrası yeniden taranmalı. Büyük veri setlerinde sitemap üretim maliyeti ölçülmeli. Veri tabanı ile editoryal şema uyumu yayın sırasındaki uygulama, SQL ve şirket incelemesine dayanır.

## Test sonuçları

- ESLint, TypeScript, 17 otomatik test, PostgreSQL 16 migration ve yetkilendirme testleri ile üretim derlemesi çalıştırıldı.
- Ayrı yerel HTTP denetimi üretim/önizleme host ayrımını, robots, sitemap filtresi ve lastmod, sayfalama canonical URL’sini, facet noindex, özel 404 durumunu, 308 yönlendirmelerini, yapılandırılmış veriyi, arama doğrulama etiketlerini ve IndexNow anahtar dosyasını sentetik verilerle doğruladı.
- Bağlantı denetimi 36 adres taradı. Sitemap’teki 16 adresin tamamı site içi bağlantılardan erişilebildi. Eksik metadata, yinelenen başlık veya açıklama, kırık bağlantı ve yetim adres raporlanmadı. Canlı arama motoru hesaplarına istek gönderilmedi.

## Kaynaklar

- [Google sitemap oluşturma ve gönderme](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Sitemap dizinleri](https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps)
- [Google canonical rehberi](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [Sayfalama](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) · [Faset taraması](https://developers.google.com/crawling/docs/faceted-navigation)
- [Google yapılandırılmış veri politikaları](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) · [Schema.org RealEstateListing](https://schema.org/RealEstateListing)
- [IndexNow protokolü](https://www.indexnow.org/documentation) · [Google izin uygulama kılavuzu](https://developers.google.com/tag-platform/security/guides/consent)

## Yayın öncesi kontrol

Üretimde onaylı HTTPS kök adresi ile dizin izni hem derleme hem çalıştırma ortamında aynı olmalıdır. Google ve Bing doğrulama alanları yalnız ilgili hesapların verdiği genel HTML doğrulama değerleri içindir. Önizleme ortamında dizin izni açılmaz.

`node scripts/audit-seo.mjs --origin https://alan-adiniz` komutu robots.txt site haritası bildirimini, tekrarlanan başlık ve açıklamaları, sosyal görsel URL’sini, JSON-LD ayrıştırmasını, iç bağlantıları ve site haritasında eksik kalan indekslenebilir kanonik sayfaları kontrol eder. JSON-LD denetimi yalnızca sözdizimini değerlendirir. Canlı alan adı doğrulaması, indeks durumu ve gerçek kullanıcı performansı ayrıca ölçülür.
