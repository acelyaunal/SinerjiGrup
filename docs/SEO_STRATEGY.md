# Teknik ve yerel SEO

- Hazırlık ekranı HTML robots metadata ile noindex ve nofollow bildirir. Önizleme erişimi barındırma katmanında sınırlandırılmalıdır. Yayında yalnızca onaylı genel sayfalar indekslenir.
- Doğrulanmış alan adıyla canonical URL üret. Sitemap’e yalnızca canonical ve indekslenebilir rotaları ekle. Yayın öncesi yönlendirmeleri, HTTP durumlarını ve Search Console mülkiyetini doğrula.
- Her genel sayfaya özgün başlık, açıklama, açık H1, dahili bağlantılar ve uygun sosyal paylaşım görseli ekle. Filtre kombinasyonlarının indekslenmesini arama değeri ve yinelenen içerik açısından değerlendir.
- Görünür ve doğrulanmış içerikle uyumlu Organization, uygun LocalBusiness alt türü ve BreadcrumbList yapılandırılmış verisini değerlendir. İlan veya yorum verileri yalnızca kaynağı ve kullanım hakkı doğrulanınca işaretlenir.
- Sinop yerel görünürlüğü için şirket adı, adres ve telefon bilgisini şirket sahibiyle doğrula. Sitede ve varsa yetkili Google Business Profile hesabında tutarlı kullan. Organik gösterim, tıklama, dizin durumu ve nitelikli talepleri ölç.

## Portföy filtreleri

- Dört koleksiyonun ve ana portföyün düz URL’si ayrı başlık ve açıklama taşır. `SITE_URL` ayarlandığında filtre, görünüm, sıralama ve seçim adresleri koleksiyonun temiz kanoniğine işaret eder. Temiz sayfalama kendi canonical adresini taşır.
- Filtreli, sıralamalı ve görünüm varyantı olan keşif adresleri `noindex, follow` gönderir. Yayın onayı geldiğinde sitemap yalnızca uygun temiz koleksiyon URL’lerini ve onaylı ilan detaylarını içermelidir. Sorgu adresleri dizine alma dışı metadata görülebilsin diye robots.txt ile engellenmez.
- Demo ilanlar geliştirmeyle sınırlıdır. Satılmış veya kiralanmış ilan detayları ve PDF dosyaları dizine alınmaz. Eski ilan bağlantısı, görünür kayıt varsa `/portfoy/[slug]` adresine yönlenir.

## Güncel uygulama

[SEO denetimi](SEO_AUDIT.md), bu belgedeki ilk planın yerini alan yayın kurallarını ve doğrulama adımlarını içerir. Temiz sayfalama kendi canonical adresini taşır. Geçerli filtre ve görünüm varyantları noindex/follow gönderir. Canonical alan adı ve üretim dizin izni ayrı ayrı tanımlanır.
