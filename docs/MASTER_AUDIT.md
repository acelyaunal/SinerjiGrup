# Sinerji Group bağımsız uygulama denetimi

Kapsam, mevcut çalışma ağacındaki genel sayfalar, personel paneli, CRM, SEO/GEO, SQL/RLS, medya, dağıtım ve proje belgeleridir. Yerel Git geçmişi bulunmadığı için faz karşılaştırması önceki QA ve performans raporları, ekran görüntüleri ve mevcut kod üzerinden yapıldı. Şirket hesapları ve üretim ortamı bu incelemenin kanıt kapsamı dışındadır.

## Puanlama

Her kategori için işlevsel kapsam 40, koruma ve hata durumları 25, yeniden çalıştırılabilir test kanıtı 20, canlı yayın önkoşulları 15 puan. Bir başlıkta çalışır ve doğrulanmış maddeler tam, sentetik veya kısmi kanıt yarım, eksik ve doğrulanamayan maddeler sıfır değer alır. Aşağıdaki alt puanlar kategori kapsamının iç değerlendirmesidir. Lighthouse, WCAG sertifikası, arama sıralaması veya şirket kalite puanı değildir.

| Kategori | İşlev | Koruma | Kanıt | Yayın | Toplam /100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mimari ve kod kalitesi | 34 | 22 | 17 | 6 | 79 |
| UI ve mobil | 36 | 21 | 17 | 8 | 82 |
| Erişilebilirlik | 33 | 20 | 15 | 6 | 74 |
| Portföy ve medya | 27 | 24 | 15 | 3 | 69 |
| Admin ve CRM | 30 | 23 | 15 | 3 | 71 |
| Veritabanı ve yayın politikası | 34 | 23 | 18 | 3 | 78 |
| Güvenlik ve gizlilik | 31 | 22 | 16 | 4 | 73 |
| Teknik SEO | 35 | 23 | 16 | 3 | 77 |
| GEO ve yerel SEO | 25 | 21 | 11 | 2 | 59 |
| Performans | 33 | 19 | 14 | 4 | 70 |
| Üretim hazırlığı | 24 | 20 | 10 | 0 | 54 |

Kritik, yayın veya veri güvenliği engeli. Yüksek, temel akışı bozan doğrulanmış hata veya yayından önce kapatılacak eksik. Orta, ölçülebilir kalite veya işletim açığı. Düşük, bakım maliyeti veya sınırlı görsel etki.

## Bulgular ve doğrulama planı

| Önem | Etkilenen dosya | Bulgular | Düzeltme veya öneri | Doğrulama |
| --- | --- | --- | --- | --- |
| Kritik, yayın engeli | [Resmî ilan kapısı](../supabase/migrations/20261201180005_admin.sql), [personel işlemleri](../src/features/admin/property-actions.ts) | Şirkete ait belge ve resmî EİDS doğrulama kanalı yok. SQL ve uygulama ilan yayınına izin vermiyor. | Şirket ve resmî doğrulama tamamlanana kadar kilidi koru. | PostgreSQL yayın reddi, yetkili önizleme ve gerçek resmî doğrulama kanıtı. |
| Yüksek, düzeltildi | [Editoryal yayın SQL’i](../supabase/migrations/20261201180007_insights.sql), [okuyucu modeli](../src/features/insights/model.ts) | Editör ve okuyucu benzersiz bölüm kimliği istiyordu. SQL yayın işlemi yineleneni kabul edebiliyordu. Böyle bir kayıt sitemap’e girip detayda görünmeyebilirdi. | [Yeni yayın kuralı](../supabase/migrations/20261201180010_insights_section_keys.sql) geçerli ve benzersiz anahtar zorunluluğu getirir. Etkilenen mevcut kayıtlar incelemeye döner. | [SQL regresyonu](../supabase/tests/insights.sql) yinelenen bölüm anahtarıyla yayının reddini ve taslağın kalmasını kontrol eder. |
| Yüksek, sağlayıcı bekliyor | [Auth](../src/lib/supabase/staff.ts), [yükleme](../src/lib/imagekit/upload.ts), [CRM alım kapısı](../src/features/crm/public-policy.ts), [dağıtım](DEPLOYMENT.md) | Gerçek Auth/MFA, e-posta teslimatı, CDN ve yedek geri dönüşü için kimlik bilgileri ve yetkili önizleme yok. Yükleme ve bildirim bağdaştırıcıları mevcut. | Ayrı önizleme projesinde gerçek rol, dönüşüm ve geri yükleme provasını tamamla. | RLS’ye ek olarak iki ayrı kullanıcıyla canlı yetki, uçtan uca CRM ve geri yükleme. |
| Yüksek, şirket onayı bekliyor | [Şirket profili](../src/config/company.ts), [gizlilik](../src/config/privacy.ts), [hizmet kataloğu](../src/features/corporate/services.ts) | NAP, çalışma saatleri, GBP, hizmet onayları ve hukuki metinler boş. İletişim sağlanan Instagram adresi ve yerel mesaj taslağına dayanıyor. | Kaynak, tarih ve imza ile onayla. KVKK metni ve kampanya izinlerini ayır. | Onaylı preview’da sayfa içeriği, JSON-LD, harita bağlantısı ve form kaydı karşılaştırması. |
| Orta | [Broşür](../src/features/property/brochure.ts) | PDF çalışıyor. Görseli yerel onaylı medya yollarından okuyor, ImageKit’teki ilan fotoğrafı PDF’ye gömülmüyor. | Onaylı CDN ana makinesi ve yol denetimiyle sınırlı, zaman aşımı ve byte tavanlı medya okumayı planla. | Gerçek onaylı görselle PDF içerik, gecikme ve hata testi. |
| Orta | [Admin kaynakları](../src/features/admin/resources.ts), [yöneticinin yayın akışı](ADMIN.md) | Hizmet, ana sayfa ve ekip kayıtları taslak. Genel site ayarları yayın tercihleriyle doğrudan bağlı değil. Medya yayın taşıması eksik. | Her tür için ayrı onay, sürüm ve yayın işlemi planla. | Yönetici ve editör rolleriyle taslak, onay, geri alma ve önbellek testi. |
| Orta | [Sitemap](../src/lib/seo/sitemap.ts), [katalog](../src/lib/seo/repository.ts), [yayın modeli](../src/features/insights/model.ts) | Her shard isteği tüm kataloğu topluyor. Bölüm kimliği dışında kalan bazı sıkı okuyucu kuralları SQL ile bire bir eşleşmiyor. | Büyük katalog öncesi shard okumasını veri tabanı düzeyinde sınırla ve şemalar arası sözleşme testi ekle. | Yük testi ve onaylı kayıtların 200, canonical ve sitemap tutarlılığı. |
| Orta | [Tarayıcı güvenlik başlıkları](../src/lib/security-headers.ts), [oturum proxy’si](../src/proxy.ts) | CSP inline açılış betiklerine ve stillere izin veriyor. Kaynak incelemesinde doğrulanmış istismar saptanmadı. | Yetkili önizlemede nonce/hash, streaming, özel cache ve oturum yenilemeyi birlikte değerlendir. | CSP tarayıcı raporu, yetkili oturum ve üretim başlık kontrolü. |
| Orta | [Erişilebilirlik raporu](ACCESSIBILITY_REPORT.md), [QA aracı](../scripts/check-ui.mjs) | Otomatik kapsam yerel Chrome’a dayanıyor. Ekran okuyucu, gerçek cihaz ve yetkili hata akışları açık. | VoiceOver, NVDA, yakınlaştırma ve gerçek form hatalarıyla manuel matris. | Kayıtlı odak sırası, konuşma ve görsel kanıt. |
| Orta | [Performans raporu](PERFORMANCE_REPORT.md), [proxy](../src/proxy.ts), [genel veritabanı istemcisi](../src/lib/supabase/public-client.ts) | Önceki karşılaştırmada mobil LCP 1,8 sn hedefinden uzundu. Dinamik ayrıntı isteğine alias sorgusu eklenebiliyor. | Türkiye’de gerçek TTFB, CDN ve veri gecikmesini ölç. Onay iptali davranışını koruyarak gereksiz alias sorgusunu değerlendir. | Preview Lighthouse, ağ izleri ve yeterli trafikte p75. |
| Düşük, düzeltildi | [Ana sayfa](../src/app/(site)/page.tsx), [ana sayfa stilleri](../src/features/home/home.css), [ilan kartı](../src/features/property/listing-card.tsx) | Fotoğraf ve tipografi yarışıyordu. Arama paneli ayrı bir kutu, bölge bağlantısı ise görsel bağlamdan yoksundu. | Bölünmüş kapak, kutusuz arama şeridi, lisanslı bölge fotoğrafı ve çizgisel ilan sunumu. | 390 ve 1440 piksel karşılaştırmalı görüntü, dokuz genişlikte taşma ve etkileşim testleri. |
| Düşük | [Geliştirme verisi](../src/features/property/fixtures.ts), [veri deposu](../src/features/property/repository.ts) | Demo ilanlar kaynakta mevcut, geliştirme koşuluna bağlı. İstemci bağımlılıkları statik olarak izlendi. PDFKit ve Sharp sunucuda kullanılıyor, harita kitaplığı yok. | Demo kapsamını koru. Yeni bağımlılık veya harita ancak gereksinimle eklensin. | Üretim demo adresi 404, bağımlılık ve çıktı incelemesi. |

Bu turda incelenen genel arayüzde sahte yorum, işlevsiz yer tutucu CTA veya başarı taklidi doğrulanmadı. Boş portföy, kapalı yayın ve kurulum bekleyen entegrasyon durumları açıkça ayrılıyor. Yönetim panelinin yetkili tarayıcı akışları ve gerçek hesap entegrasyonları ayrıca doğrulanmalıdır.

## Faz dosyaları

- Görsel düzen ve sunum. [Ana sayfa](../src/app/(site)/page.tsx), [ana sayfa CSS](../src/features/home/home.css), [ilan kartı](../src/features/property/listing-card.tsx) ve [portföy CSS](../src/features/property/property.css).
- Yayın doğrulaması. [Migration](../supabase/migrations/20261201180010_insights_section_keys.sql) ve [SQL regresyon testi](../supabase/tests/insights.sql).
- Belgeler. [Admin](ADMIN.md), [veritabanı](DATABASE.md), [kararlar](DECISIONS.md), [tasarım](DESIGN_SYSTEM.md), [Insights](INSIGHTS.md), [performans](PERFORMANCE_REPORT.md), [QA](QA_REPORT.md) ve [SEO stratejisi](SEO_STRATEGY.md).

## Son doğrulama ve karar

- Lint, TypeScript, 19 Node testi, PostgreSQL 16 migration/yetki testleri ve varsayılan üretim derlemesi geçti. Npm denetimi kilitli bağımlılıklarda sıfır eşleşen danışman bildirdi. İlk veritabanı ve derleme denemelerini kesen disk kısıtı, geçici derleme önbelleğinin temizlenmesinden sonra giderildi.
- Chromium, varsayılan derlemede 8 ve yerel sentetik RPC derlemesinde 11 rotayı dokuz genişlikte kontrol etti. Axe 390 ve 1440 pikselde ihlal bildirmedi. Tarayıcı çalışma zamanı, hidrasyon ve CSP hatası gözlenmedi. Temsili ilan favori/karşılaştırma, filtreli sayfalama, WhatsApp bağlantısı ve PDF testleri geçti.
- Varsayılan derlemede taranan 23 site içi adreste kırık bağlantı bulunmadı. Yerel canonical senaryosunda sitemap 18 adres içerdi; yönetim ve satılmış test ilanı dışında kaldı. Önizleme erişim politikası ve yönetim no-store yanıtı doğrulandı.
- Yeni kapak yerel mobil Lighthouse’ta 95 performans, 100 erişilebilirlik, 2,88 sn LCP verdi. Canlı performans, gerçek ImageKit galeri dosyaları ve erişilebilirlikte manuel yardımcı teknoloji kontrolleri açık. [Ölçüm ayrıntıları](PERFORMANCE_REPORT.md)

**Faz kararı.** Yerel düzeltmeler doğrulandı. Üretim/yayın fazı için şirket ve hukuk onayları, EİDS, gerçek sağlayıcılarla korumalı ortam testleri ve geri yükleme provası bekleniyor. [Yayın kontrol listesi](RELEASE_CHECKLIST.md)

## Şirket araştırması sonrası durum denetimi

Güncel kapsam ve ayrıntılı kanıt matrisi [proje durumunda](PROJECT_STATUS.md). Görsel inceleme [tasarım denetiminde](DESIGN_AUDIT.md). Tarihsel puanlar önceki denetime aittir.

- Şirket dosyalarının yeni merkezi konumu `src/content/company`. Genel izdüşüm `src/config/company.ts`. Araştırma dosyası sunucuya özel ve yönetim kopyası RLS ile sınırlı. Marka, kurucu adı, kuruluş yılı ve duyuru bağlantısı çekirdek alanlarda tekrar tanımlanmıyor. Onay bekleyen biyografi ve tanıtım metnindeki ad/yıl doğal metin tekrarlarıdır. Aktarım halen manuel. Onaylanan alanların güncelliği bu aktarımda karşılaştırılmalı.
- Telefon, WhatsApp, adres, TTBS numarası, kurucu LinkedIn ve ekip adları araştırma kaydıdır. Yayımlanan profilde mevcut Instagram bağlantısı sağlanan bağlantı olarak kalır, doğrulanmış kurumsal `sameAs` değeri sayılmaz. Yetki belgesi ve şirket faaliyet kapsamı dış platformda görünmekle onaylanmış sayılmaz.
- CRM, medya, Auth ve editoryal yayın bağdaştırıcıları kodda mevcut. Varsayılan yapılandırmada iletişim mesaj taslağı çalışır, gerçek CRM teslimi oluşmaz. Genel portföy boş kalır. Gerçek entegrasyon onayı için izole hesap ve hizmet başına kabul testi gerekir.
- Doğrulanabilir yeni farklar. Yazar adı ve uzmanlık makalede görünür, ayrı yazar rotası veya sabit yazar kimliği yok. İçerik yönetimi şirket alanlarını JSON ile saklıyor, genel site bu düzenlemeleri otomatik almıyor. PDF yalnız yerel onaylı görsel yolunu okuyor. Bu açıklar önceliklere bağlandı.
- Kritik yayın kararı değişmedi. EİDS, şirket onayları, sağlayıcı güvenliği ve KVKK kabulü açık. Bu turda uygulama kaynakları, ortam ve üretim sistemleri değiştirilmedi.

Doğrulama sonucu: lint, TypeScript, 19 test, PostgreSQL 16 ve üretim derlemesi geçti. Bağlantı taraması, gerçek tarayıcı ve tek mobil Lighthouse koşusunun ayrıntıları [proje durumunda](PROJECT_STATUS.md#bu-turda-ölçülen-sonuçlar) kayıtlıdır.
