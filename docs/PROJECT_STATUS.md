# Sinerji Group proje durumu

**1 Aralık 2026 · Yerel denetim.** Çalışan bir uygulama ve kapsamlı yerel testler mevcut. Gerçek ilan yayını veritabanında kilitli. Üretim sağlayıcıları, şirket onayları ve canlı operasyon doğrulanmayı bekliyor. Bu çalışma ağacında Git geçmişi yok. Kapsam karşılaştırması mevcut kaynak kodu, önceki test raporları ve şirket araştırması gereksinimlerine dayanır.

## Yığın ve yerleşim

Node 22, Next.js 16 App Router, React 19, TypeScript, Tailwind 4 ve CSS tasarım token’ları. Zod giriş ve entegrasyon verisini doğrular. Supabase Auth ve PostgreSQL için oturumlu ve anonim sunucu istemcileri ayrıdır. ImageKit medya bağdaştırıcısı, Sharp yeniden kodlama ve sunucu tarafında PDFKit vardır. Vercel ve GitHub CI yapılandırması hazırlanmıştır.

| Konum | Sorumluluk |
| --- | --- |
| `src/app/(site)`, `src/components`, `src/styles` | Genel rotalar, erişilebilir bileşenler ve görsel sistem |
| `src/app/(staff)`, `src/features/admin`, `src/features/crm` | Personel, yönetim ve CRM |
| `src/config/company.ts`, `src/content/company` | Genel yayın izdüşümü ve özel şirket araştırması |
| `src/features/property`, `src/features/insights`, `src/lib` | Portföy, editoryal akış ve servis bağdaştırıcıları |
| `supabase/migrations`, `supabase/tests`, `tests`, `scripts` | Şema, yetkiler ve otomatik kontroller |

## Rota yüzeyi

- Genel girişler. Ana sayfa, gayrimenkul arama ve dört kategori, kurumsal dizin ve dört alt sayfa, hizmet dizini, iletişim, danışmanlık, portföy başvurusu, site bilgileri ve dört gizlilik sayfası.
- Veriye bağlı rotalar. Portföy ve broşür, bölge/mahalle, rehber ve piyasa raporu. Hizmet ayrıntıları şirket onayına bağlı. Dizin sayfalarında içerik yoksa boş durum görünür, özel detay adresleri açılmaz.
- Personel. Giriş, yönetim ana sayfası, portföy, müşteri, talep, randevu, danışman, editoryal içerik, medya, rapor, kullanıcı, SEO/yönlendirme, ayarlar ve denetim. Kayıt, doküman, CSV, PDF ve iCalendar yolları ayrı yetkiye bağlıdır.
- Geliştirme. Konsept tasarım ve demo medya rotaları `.dev.tsx` veya `.dev.ts` uzantısıyla üretim dışında tutulur.

## Gereksinim matrisi

Durum, uygulanmış kod ile sağlayıcı veya yayın kanıtı arasındaki farkı belirtir. Yerel SQL testlerinin Auth servisi ve özel CDN akışını bire bir kapsamadığı yerlerde ayrıca not düşülür.

| Gereksinim | Durum | Kanıt | Açık uygulama | Öncelik | Bağımlılık | Doğrulama |
| --- | --- | --- | --- | --- | --- | --- |
| Genel sayfalar, ortak tasarım sistemi | Uygulandı | [Site](../src/app/(site)), [CSS](../src/styles/design-system.css) | İmzalı marka ve özgün medya sonrası görsel QA | P2 | Marka varlıkları | Chrome, axe, gerçek cihaz |
| Portföy, filtre, sayfalama, favori, broşür | Uygulandı, yayın kilitli | [Arama](../src/features/property/discovery.tsx), [veri](../src/features/property/repository.ts), [seçimler](../src/features/property/selections.tsx) | Gerçek envanter, ilan başına yayın yetkisi | P0 | EİDS ve şirket | SQL yayın kapısı, yetkili preview |
| ImageKit ve PDF | Kısmi | [Yükleme](../src/lib/imagekit/upload.ts), [teslim](../src/lib/imagekit/delivery.ts), [PDF](../src/features/property/brochure.ts) | Gerçek/CDN onay döngüsü ve PDF’ye ImageKit resmi | P1/P4 | Uç nokta, anahtar, fotoğraf hakları | Onayla, kaldır, CDN purge, PDF içerik testi |
| Yönetim ve erişim | Yerel SQL ve kod var | [Roller](../src/features/admin/access.ts), [Auth](../src/lib/supabase/staff.ts), [panel](../src/app/(staff)/admin) | Yetkili Auth, iki ayrı rol, MFA, geri dönüş provası | P0/P1 | Korumalı Supabase | RLS ve gerçek tarayıcı oturumu |
| CRM, randevu ve iletişim | Kısmi | [CRM](../src/features/crm), [form kapısı](../src/features/crm/public-policy.ts) | Onaylı aydınlatma, gerçek alım, e-posta ve izleme | P0/P1 | Hukuk, Supabase, bildirim | Formdan kayda, atama, randevu, silme ve bildirim |
| Kurucu, ekip, hizmet, belge, medya | Özel taslak | [Model](../src/content/company), [yönetici işlemi](../src/features/admin/company-draft-action.ts) | Onaylı okuma katmanına kontrollü aktarım, bireysel ekip/sertifika formları gerekirse | P1/P4 | Şirket ve hak sahipleri | Özel kayıt ve genel izdüşüm fark testi |
| Teknik SEO | Kod var, canlı kapalı | [SEO](../src/lib/seo), [proxy](../src/proxy.ts), [robots](../src/app/robots.ts) | Domain, doğrulama, gerçek yayında canonical/sitemap denetimi | P3 | Domain, arama araçları | 200/404/308 ve sitemap eşleşmesi |
| GEO, editoryal ve yazar | Kısmi | [Kurucu/kurum](../src/lib/seo/schema.tsx), [Insights](../src/features/insights/pages.tsx) | Onaylı yazar profili ve kalıcı yazar kimliği, seçilmiş içerik | P3 | Uzman ve içerik kanıtı | SSR, kaynak ve şema doğrulama |
| Yerel SEO ve coğrafya | Kısmi | [Yerel strateji](LOCAL_SEO_STRATEGY.md), [şirket](../src/config/company.ts) | Teyitli NAP, GBP, bölge kapsamı ve adres | P3 | Şirket | Site/GBP tutarlılık kontrolü |
| Gizlilik ve veri erişimi | Teknik çerçeve var | [RLS](../supabase/migrations), [gizlilik](../src/config/privacy.ts), [güvenlik](SECURITY_AUDIT.md) | Onaylı KVKK metinleri ve veri aktarım/başvuru prosedürü | P0 | Hukuk ve veri sorumlusu | Anonim ve rol testleri, saklama ve silme provası |
| Performans ve erişilebilirlik | Yerel kanıt | [Bütçe](PERFORMANCE_BUDGET.md), [Lighthouse CI](../lighthouserc.cjs), [tarayıcı QA](../scripts/check-ui.mjs) | Canlı bölgesel performans, cihaz ve ekran okuyucu testi | P2 | Korumalı preview, gerçek medya | Tekrarlı Lighthouse, CrUX/RUM p75, manuel WCAG |
| Üretim işletimi | Hazırlık | [CI](../.github/workflows/ci.yml), [dağıtım](DEPLOYMENT.md), [kontrol listesi](RELEASE_CHECKLIST.md) | Sağlayıcı sahipliği, DNS, izleme, CI, restore | P0/P1 | Şirket yetkilileri | Yayın provası ve imzalı kabul |

Ayrıntılı açıklar [birleşik denetimde](MASTER_AUDIT.md), görsel değerlendirme [tasarım denetiminde](DESIGN_AUDIT.md), sıralama [yol haritasında](ROADMAP.md).

## Bu turda ölçülen sonuçlar

- ESLint, TypeScript, 19 Node testi, PostgreSQL 16 migration/seed ve erişim testleri ile Next.js üretim derlemesi geçti.
- Chromium’da sekiz rota dokuz genişlikte kontrol edildi. 390 ve 1440 pikselde axe ihlal bildirmedi. Mobil menü, klavye atlama bağlantısı, iletişim taslağı, hatalı sayfalama, noindex, özel yönetim cache’i ve farklı kaynak yükleme reddi doğrulandı. Taranan 23 site içi adreste kırık bağlantı bulunmadı.
- Genel HTML, RSC ve istemci JS çıktılarından 135 dosya örnek özel adres, telefon, yetki no, ekip adı ve slogan için tarandı. Eşleşme yok. Yerel RLS testleri anonim ayar erişimini ve yetkisiz düzenlemeyi reddetti. Kaynakta hedeflenen özel anahtar biçimleri bulunmadı. Canlı CDN ve Auth arkası bu kapsamın dışında.
- Yerel mobil Lighthouse 13.5.0 ana sayfa tek koşusu. Performans **98**, erişilebilirlik **100**, en iyi uygulamalar **100**, SEO **66**, LCP **2,35 sn**, CLS **0,001’in altında**, TBT **18 ms**. Aktarılan JS **153.700 B**, 180 KiB hedefinin içinde. LCP 1,8 sn hedefinin üzerinde. SEO puanı dizine kapalı yerel ortamda alındı. Gerçek INP, sahada p75 ve Türkiye TTFB ölçülmedi.

## Güvenlik ve sonraki karar

Anahtar adları `.env.example` dosyasında, sunucu sırları sunucu bağdaştırıcılarında. Hizmet anahtarı ve KVKK onayı olmadan genel CRM açılmaz. Yetki belgesi ve EİDS onayına kadar genel ilan açılmaz. Ek onay olmadan yeni logo, kurumsal renk veya tasarım değişikliği yok. Kod değişikliği ve üretim dağıtımı yapılmadı.

## Denetim sonrası uygulama

Kontrollü telefon/e-posta sürümleri, PDF fotoğraf ve QR, yükleme ilerlemesi, korumalı önizleme işareti ve yerel geri yükleme modu eklendi. Canlı kabul kanıtı ve yayın kararları [entegrasyon durumunda](INTEGRATION_STATUS.md) ve [yayın engellerinde](RELEASE_BLOCKERS.md).
