# Yönetim paneli

Personel yönetimi `/admin/login` ile açılır. Hesap Supabase Auth’ta yetkili bir operatör tarafından oluşturulur. Aktif **super_admin** panelde mevcut Auth kimliğine rol verebilir. Uygulamada kayıt formu yoktur. Panel sayfaları, dosya indirmeleri ve mutasyonlar sunucuda rolü kontrol eder. Veritabanı atamalar ve satır erişimini RLS ile denetler. Personel yanıtları özel olarak işaretlenir ve dizine alınmaz.

`ADMIN_LOGIN_RATE_SECRET` en az 32 karakterlik sunucu sırrıdır. Girişte e-posta HMAC’i üzerinden 15 dakikada altı deneme sınırı uygulanır. Kişisel e-posta sayaç tablosuna yazılmaz. Dağıtımda Supabase Auth hizmetinin kendi kötüye kullanım limitleri ve yetkili personel hesapları da gereklidir.

| Rol | Yönetim alanları |
| --- | --- |
| Süper yönetici | Yönetici alanları ve mevcut Auth hesaplarına rol/aktiflik atama |
| Yönetici | Portföy, CRM, randevular, danışmanlar, içerikler, medya, SEO, raporlar, ayar ve denetim kayıtları |
| Danışman | Atanmış ilanlar ve müşteriler, bağlı talepler ve randevular, kendi taslağına medya ekleme |
| İçerik editörü | İçerik, bölge rehberi ve piyasa raporu taslakları |

İlanlar taslak olarak girilir. Yetkili personel incelemeye gönderebilir. Yönetici taslağa döndürebilir veya arşivleyebilir. Fiyat değişiklikleri ve görsel sırası veritabanından izlenir. Önizleme PDF’i ve yetki evrakı giriş gerektirir. CSV önizleme kullanıcıya ve dosyaya bağlı imzalanır. Aynı referans ve slug, dosya içinde ve veritabanında kontrol edilir. İçe aktarma tek toplu yazma işlemidir.

## Türkiye ilan yayını

1 Aralık 2026 tarihinde incelenen Ticaret Bakanlığı duyurusu, kimlik ve yetki doğrulamasının elektronik ortamda verilen tüm taşınmaz ilanlarını kapsadığını belirtir. Yönetmelik değişikliği, ilan öncesi kimlik ve taşınmaz yetkisinin doğrulanmasını ve yanıltıcı ilanlara karşı önlemleri düzenler. Emlak işletmesinin geçerli Taşınmaz Ticareti Yetki Belgesi ve malikin taşınmaz bazında verdiği yetki, resmî kanaldan teyit edilmelidir. EİDS yetkisi yazılı yetkilendirme sözleşmesi ve diğer gerekli belgelerin yerini tutmaz. [Ticaret Bakanlığı duyurusu](https://www.ticaret.gov.tr/haberler/ticaret-bakanligi-tasinmaz-ve-tasit-ticaretinde-uygulanmakta-olan-elektronik-ilan-dogrulama-sistemi-eids-kapsaminda-kimlik-ve-yetki-dogrulamasi-zorunlulugunu-instagram-facebook-ve-whatsapp-da-dahil-olmak-uzere-elektronik-ortamda-verilen-tum-tasinmaz-ve-tasi) · [Resmî Gazete](https://www.resmigazete.gov.tr/eskiler/2023/08/20230831-6.htm) · [Ticaret Bakanlığı yetkilendirme açıklaması](https://icticaret.ticaret.gov.tr/haberler/elektronik-ilan-dogrulama-sistemi-eids-yetki-dogrulama-uygulamasi-hayata-gecirildi)

Canlı yayın için işletme belgesinin ve platformun ilgili resmî doğrulama erişiminin teyidi, ilan başına güvenilir doğrulama yanıtı, yanıltıcı içeriğe karşı inceleme ve doğrulama süresi/iptal takibi gereklidir. TTBS izin ekranı ve EİDS portalı resmî kanallardır. Özel belge yüklemek, EİDS’den alınmış doğrulama sonucu sayılmaz. [EİDS portalı](https://eids.ticaret.gov.tr/) · [TTBS izin takibi](https://kastamonu.ticaret.gov.tr/duyurular/eids-uzerinden-ilan-yayinlama-izinlerinin-takibine-iliskin-duyuru)

Mevcut migration, ilanı `published` durumuna geçirmeyi engeller ve genel portföy görünümünü kapatır. Kullanıcı arayüzünde bu kilidi açan ayar yoktur. Gelecekte resmî entegrasyon tamamlanırsa yayın yetkisi yalnızca sunucu tarafından güvenilir doğrulama sonucuna göre açılmalıdır.

Hizmet, ana sayfa ve ekip içerikleri özel taslak olarak saklanır. Bu üç içerik türünün genel yayını ve ImageKit dosyasının genel teslim alanına taşınması ayrı süreç gerektirir. Yayımlanmış ilan ve rehberler, panelde girilen SEO başlığı ve açıklamasını okuyabilir. Genel site ayarları için ayrı yayın süreci gerekir.

## Kadro

`/admin/kadro` ekranında içerik editörü veya yönetici profil taslağı oluşturabilir, özel aday dosyasını yükleyebilir ve korumalı önizlemeyi açabilir. Yönetici etkin ve doğrulanmış profili inceleme referansıyla yayımlar veya arşivler. Profil ayrıntısındaki yapılandırılmış alanlar görev, uzmanlık, eğitim, kariyer, belge, LinkedIn, kurumsal e-posta, gösterim sırası ve SEO metnini taşır. İzinli portreler için `/media/team/` altında desteklenen raster dosya yolu kullanılır. Taslaklar ve pasif veya arşivlenmiş kayıtlar genel dizinde yer almaz.

## Yeni ilan ekleme

`/admin/login` üzerinden personel e-postanız ve parolanızla giriş yapın. Genel bakış veya Portföyler ekranında **Yeni ilan** düğmesini kullanın. Başlık, açıklama, işlem, tür, ilçe, fiyat ve brüt alanı girin. İlan bağlantısı ve referans otomatik oluşturulur. Kaydetme işlemi, özel taslağın fotoğraf bölümünü açar.

Fotoğrafları sırayla yükleyebilirsiniz. JPEG, PNG ve WebP kabul edilir; dosya başına sınır 4 MB’tır. Fotoğrafların sırasını panelden değiştirebilirsiniz. Fotoğraf yükleme için ImageKit, oturum ve kayıt için Supabase yapılandırılmalıdır. Yetkili bir personel hesabı ile taşınmaz türleri ve ilçeler tanımlanmış olmalıdır. Taslaklar şirket içi kullanımdadır.

### Sahibinden ilan aktarımı

Sahibinden’in kurumsal mağaza ekranındaki **Ofisim → İlan Aktarımı** bölümünden yetkili dışa aktarma dosyasını indirin. Dosya başlıklarına ve içerdiği alanlara göre uygulamanın CSV biçimine eşleme yapılır. Portföy panelindeki **CSV içe aktar** önizlemesi aynı referansı tekrar eklemeyi engeller ve geçerli satırları taslak olarak kaydeder. Fotoğraf dosyaları ve videolar yalnızca kullanım hakkı olan kaynaklardan eklenir. İlan yayını mevcut EİDS doğrulama kapısına bağlıdır. [Sahibinden veri transferi](https://yardim.sahibinden.com/hc/tr/articles/19749005158172)

### İlan videosu

Taslağın **İlan videosu** alanından en fazla 4 MB boyutunda bir MP4 eklenebilir. ImageKit ve veritabanı yapılandırması gerekir. Dosya özel alana kaydedilir. Yetkili panelde önizleme bağlantısı beş dakika geçerlidir. Sesli videolar için gömülü altyazı kullanılır. Halka açık ilanda video ancak mevcut medya ve ilan yayın koşulları karşılandığında görünür.
