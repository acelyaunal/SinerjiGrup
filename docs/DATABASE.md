# Supabase ve PostgreSQL

Portföy arayüzü `PropertyRepository` sözleşmesi üzerinden çalışır. Supabase URL’si ve yayımlanabilir anahtar birlikte ayarlandığında sunucu, oturumsuz bir istemciyle `search_public_properties` RPC’sini çağırır. Bu işlev filtreleme ve sayfalamayı PostgreSQL’de yapar. Personel oturumu portföy sorgusuna aktarılmaz. Ayarlar boşken üretim boş portföy, geliştirme işaretli uygulama örnekleri sunar. Yerel SQL seed’i, Supabase bağlandığında da halka açık listeye çıkmayan bir taslak oluşturur.

## Tablo kararları

| Alan | Tablolar ve kullanım |
| --- | --- |
| Personel | `profiles` aktiflik ve rolü, `consultants` ayrı iş iletişimini tutar. Sabit dört rol `staff_role` enum’udur. Ayrı rol tablosu ve rol atama tablosu gerekmiyor. |
| Konum ve tür | `cities`, `districts`, `neighborhoods`, `property_types`. İlçe/mahalle ve tür/kategori uyumu bileşik yabancı anahtarlarla kontrol edilir. |
| Portföy | `properties`, `property_images`, `property_features`, `property_documents`, `property_authorizations`, `property_status_history`. Belgelerin erişimi ile yetki doğrulaması farklı işlemler olduğu için iki ayrı tabloda tutulur. |
| CRM | `customers`, `leads`, `appointments`, `customer_activities`. Notlar faaliyet türüdür. Danışmanlık, hizmet, mülk sahibi, bilgi ve randevu talepleri `lead_kind` ile ayrılır. Ayrı `customer_notes`, `service_requests` ve `property_owner_requests` tabloları açılmadı. |
| İçerik | `articles` ve `article_categories`. Bölge rehberi ve piyasa raporu, aynı yayın alanlarını ve izinleri kullanan içerik türleridir. Ayrı `regional_guides` ve `market_reports` tabloları açılmadı. |
| Altyapı | `media`, `site_settings`, `seo_metadata`, `redirects`, `audit_logs`. SEO metadata ve yönlendirmeler dar kapsamlı genel RPC’lerle kullanılır. Genel site ayarlarını uygulamak ayrı yayın konusu olarak kalır. |

Uygulama tabloları UUID anahtarları, oluşturulma ve güncellenme tarihleri, RLS, ilişki kısıtları ve sorgu indeksleri kullanır. Slug’lar içerik türüne göre tekil, mahalle ve ilçe slug’ları üst coğrafyaları içinde tekildir. İlan fiyatı TL numeric, alanlar m² numeric olarak saklanır. İlan durumu değişikliği satır kilidi altında yapılır ve geçmiş kaydı aynı işlemde yazılır. Müşteri ve ilk talebi gerektiğinde `create_customer_lead` tek işlemde oluşturur. Denetim kayıtları tetikleyici ile üretilir ve yalnızca aktör kimliği, işlem, tablo ve nesne kimliğini içerir.

## Yetki matrisi

| Alan | Anonim | Danışman | İçerik editörü | Yönetici | Süper yönetici |
| --- | --- | --- | --- | --- | --- |
| Genel portföy ve yazılar | Onaylı portföy için daraltılmış RPC ve onaylı yazı alanları | Genel okuma | Genel okuma | Genel okuma | Genel okuma |
| İlan yönetimi | — | Atanmış ilanı okur. Kendi taslağını düzenler ve doğrulamaya gönderir | — | Tüm ilanlar, atama, durum ve yayın kararı | Yönetici ile aynı |
| CRM, görüşmeler ve notlar | — | Yalnızca kendisine atanmış müşteri ve bağlı kayıtlar | — | Tüm kayıtlar ve atama | Yönetici ile aynı |
| Özel belge depolaması ve yetkiler | — | — | — | Özel belge ve yetki yönetimi | Yönetici ile aynı |
| Medya | Yalnızca onaylı genel dosya yolu | Kendi ilan taslağına özel yükleme | — | Taslağa yükleme ve yayın dosyası onayı | Yönetici ile aynı |
| İçerik yönetimi | — | — | İçeriği okur, kendi taslaklarını düzenler | Düzenleme ve yayın | Yönetici ile aynı |
| Ayarlar, SEO ve yönlendirmeler | — | — | — | Yönetim | Yönetici ile aynı |
| Denetim ve rol yönetimi | — | — | — | Denetim okuma | Denetim okuma, rol ve aktiflik atama |

Rol, kullanıcı metadata’sından alınmaz. Sunucu Supabase Auth ile hesabı doğrular ve aktif rolü RPC ile tekrar okur. PostgreSQL her erişimde rolü ve atamayı RLS üzerinden uygular. Normal API erişimi rol değiştirme, ilan durumunu ham tablo güncellemesiyle değiştirme ve denetim kaydına yazma yetkisine sahip değildir. Son aktif süper yönetici uygulama RPC’siyle kaldırılamaz.

Bir ilanın görünmesi için yayımlanabilir durum, onay, yayın tarihi ve süresi dolmamış yetki kaydı ile özel depoda ilgili belgenin bulunması gerekir. Yetki iptali, belgenin kaldırılması veya sürenin geçmesi sonraki sorguda ilanı gizler. Genel RPC hassas adres, koordinat, mal sahibi, belge anahtarı ve özel medya konumu döndürmez. Danışmanın yalnızca açıkça onaylanan iş iletişimi paylaşılır. Metin ve fotoğraf içeriğindeki hassas bilgiler yayın incelemesinde ayrıca kontrol edilir.

## Yerel kurulum ve doğrulama

1. Docker ve Supabase CLI bulunan bir geliştirme ortamında `supabase start` çalıştır. Yerel migration ve seed için `supabase db reset` kullan. Bu komutu yalnızca yerel ortamda çalıştır.
2. `.env.example` dosyasındaki adları kullanarak `.env.local` içinde yerel Supabase URL’sini ve yayımlanabilir ya da yerel anon anahtarı ayarla. Next.js üretim derlemesinden önce genel değerleri sağla. Uygulama, yanlışlıkla verilen ayrıcalıklı anahtarı reddeder.
3. Yerel Auth yönetiminde bir kullanıcı oluştur ve ilk süper yönetici profilini yerel PostgreSQL sahibiyle ekle. Profil kimliği, Auth kullanıcı UUID’siyle eşleşir. Diğer roller `set_staff_access` RPC’siyle atanabilir. Her ortamda halka açık kayıt kapalı tutulmalıdır. Yerel `config.toml` bu ayarı içerir.
4. `/personel/giris` personel girişidir. Oturum çerezleri HttpOnly ve SameSite=Lax kullanır. Üretimde HTTPS Secure çerez gerekir.
5. `npm run test:db`, yalnızca geçici Unix soketinde PostgreSQL 16 başlatır. Migration, idempotent seed, rol sınırları, özel belgeler, yayın kaldırma ve işlem geri alma testlerini yürütür. Supabase Auth ve Storage sözleşmeleri yerel PostgreSQL test tablolarıyla temsil edilir. Bu komut GoTrue veya canlı Supabase uç noktası testi değildir.

Tablo tiplerini yerel migration’dan üretmek için `./scripts/test-database.sh --emit-types` çıktısını `src/lib/supabase/tables.generated.ts` dosyasına al. RPC argümanları ve dönüşleri `database.types.ts` içinde tiplenir. JSON portföy sonuçları ayrıca Zod ile doğrulanır. Özellikle Supabase istemcisiyle ilişkili sorgular eklendiğinde tam ilişki tipleri için `supabase gen types typescript --local` kullanılabilir.

## ImageKit

`POST /api/staff/properties/{id}/image` yalnızca aynı kaynaktan ve yetkili personel oturumuyla taslak ilanlar için çalışır. Gövde ham JPEG, PNG veya WebP dosyasıdır. `Content-Type` ve URL kodlanmış `X-Image-Alt` başlığı gerekir. Sunucu 4 MB ve 24 MP sınırlarını, bildirilen türle gerçek kodlamanın eşleşmesini ve tek kareyi doğrular. Görsel en fazla 2200 px olacak şekilde yeniden kodlanır ve metadata temizlenir.

Sunucu, ImageKit V2 yükleme parametrelerini iki dakikalık imzayla gönderir. Dosya `/staging/properties/{id}/` altında özel olarak saklanır. Anahtar ve imza tarayıcıya iletilmez. Veritabanı medyayı ve ilan ilişkisini tek işlemde yazar. Kesin DB reddinde uygulama oluşturduğu özel dosyayı silmeyi dener. Belirsiz ağ hataları ve başarısız temizleme için özel staging dosyaları periyodik olarak uzlaştırılmalıdır.

Yönetici, içerik ve hak kontrolünden sonra ImageKit’te onaylı bir kopyayı `/public/properties/{id}/` altında oluşturup `approve_property_media` ile yolu kaydeder. Duyarlı görseller çözünürlüklü kaynaklar ve otomatik format seçimiyle teslim edilir. Yetki evrakları ayrı `property-private` Supabase Storage alanında tutulur. Yayından kaldırmada genel ImageKit kopyası ve CDN önbelleği ayrıca temizlenmelidir. [ImageKit yükleme V2](https://imagekit.io/docs/api-reference/upload-file/upload-file-v2) · [Otomatik görsel formatı](https://imagekit.io/docs/image-optimization)

İletişim formları onaylı CRM aydınlatması ve imza yapılandırması varsa talep kaydı oluşturur. Yapılandırma yokken tarayıcıdaki taslak akışı sunulur.

Yönetim paneli ve resmî ilan doğrulama kuralları için [ADMIN.md](ADMIN.md) dosyasına bakın. Yönetim migration’ı uygulandığında genel ilan yayını EİDS entegrasyonu tamamlanana kadar kapalıdır.

Genel talep alımı, CRM görünümü, izin kayıtları ve saklama iş akışı için [CRM.md](CRM.md) dosyasını kullanın.
