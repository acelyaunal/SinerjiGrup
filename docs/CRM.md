# Sinerji Group CRM

`/admin/talepler` dokuz aşamalı Kanban ve sayfalı tabloyu sunar. Aşama, kaynak, müşteri ve danışman filtreleri PostgreSQL’de uygulanır. Müşteri araması ad, telefon ve e-postayı POST gövdesinde kullanır. Arama terimi URL’ye yazılmaz. Müşteri ayrıntısı iletişim geçmişini, iç notları, takipleri, ilan ilişkilerini, randevuları ve izin kayıtlarını gösterir.

Genel iletişim, danışmanlık ve mülk sahibi formları ayrı kaynak olarak kaydedilir. İlan bilgisi ve gösterim talebi, yalnızca genel portföyde gerçekten görünür ve uygun durumdaki ilanla ilişkilendirilir. Yönetim migration’ındaki EİDS yayın kilidi yürürlükteyken genel ilan formları açılmaz. Yönetici önce haricî kaynağı şirketin kabul ettiği belgeden doğrular ve kişisel veri içermeyen referansı kaydeder. Personel bu kaynakları manuel talep girerken seçebilir.

## Genel talep kaydını açma

1. Şirket ve hukuk ekibi veri sorumlusunu, işleme amaçlarını ve dayanaklarını, aktarım koşullarını, ilgili kişi iletişim kanalını, tutulacak alanları, yetkileri ve saklama sürelerini onaylar.
2. Yetkili PostgreSQL operatörü, `app_private.crm_notices` tablosuna benzersiz bir sürüm, onaylı aydınlatma metni ve onay zamanı ekler. Yeni sürüm etkinleştirilirken eski sürüm aynı işlemde pasife alınır. Aydınlatma sürümleri düzenlenemez. İsteğe bağlı pazarlama için ayrı metin ve işaret kutusu etiketi ancak ayrıca onaylandıysa verilir.
3. `CRM_INTAKE_SECRET` değerini uygulamanın sunucu ortamına ve aynı gizli değeri veritabanında `app_private.crm_intake_key` tablosundaki tek kayda güvenli olarak gir. Değeri komut geçmişine, örnek yapılandırmaya ve loga koyma. Kurulum otomasyonunda bağlanmış parametre kullan. Yayımlanabilir Supabase URL ve anahtarı da yapılandırılmış olmalıdır.
4. Bu kurulum tamamlanmadan mevcut tarayıcı mesaj taslağı akışı çalışır. Genel formlar açık olduğunda HMAC ile imzalı, kısa süreli, tek kullanımlık çağrı ve veri tabanı hız sınırı kullanılır. Ham IP kayda alınmaz. Barındırma katmanında güvenilir proxy başlıkları ve kötüye kullanım limitleri ayrıca yapılandırılmalıdır.

Aydınlatma metni sürümü, form zamanı ve isteğe bağlı pazarlama seçimi başarıyla kaydedilen taleple ilişkilidir. Kutunun başlangıçta işareti yoktur ve hizmet talebi için zorunlu değildir. Pazarlama seçiminin geri çekilmesi, ilk beyanın üzerine yazılmadan tarihlenir. Genel formda beyan edilen iletişim bilgisi kimlik veya pazarlama izni doğrulaması olarak kullanılmaz. [KVKK aydınlatma yükümlülüğü](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-) · [Ayrı metinlere ilişkin 2026/347 sayılı İlke Kararı](https://www.kvkk.gov.tr/Icerik/8710/veri-sorumlulari-tarafindan-acik-riza-ve-aydinlatma-metinlerinin-ayri-ayri-duzenlenmesi-gerektigi-hakkinda-kisisel-verileri-koruma-kurulunun-18-02-2026-tarihli-ve-2026-347-sayili-ilke-kararina-iliskin-kamuoyu-duyurusu)

## Rol, mükerrer kayıt ve dışa aktarma

Anonim kullanıcı imzalı talep oluşturabilir ve onaylı genel metni görebilir. Müşteri verilerini okuyamaz. Yeni genel talepler atanmamış kutusuna düşer. Aynı ve çelişmeyen iletişim bilgilerine sahip tek bir atanmamış kayıt varsa yeni talep o kayda bağlanır. Atanmış veya çelişen kayıtlar otomatik birleştirilmez. Yetkili personel müşteri ekranında kapsamı içindeki olası tekrarları görür.

Yönetici atama, saklama kararı ve CSV dışa aktarma yapabilir. Danışman yalnızca atanmış kayıtları, ilgili faaliyetleri ve takipleri görebilir. CSV aynı kaynaklı POST ve yetkili oturum gerektirir. Dosyada ad, telefon, e-posta ve müşteri türü bulunur. Talep metni, izin ve iç notlar çıkmaz. Formül hücreleri etkisizleştirilir. Çıktı önbelleğe alınmaz ve işlem aktör kimliğiyle denetlenir. Oluşturulan dosyaların erişimi ve imhası şirket sürecinde ayrıca yönetilir.

## Saklama ve silme

Yönetici müşteri kaydına hukuk tarafından onaylanmış silme tarihini ve varsa hukuki bekletmeyi girer. Tarih geldiğinde ve bekletme yoksa süper yönetici onay diyaloğuyla siler. İşlem müşteri, talepler, notlar, randevular, takipler ve izin kayıtlarını tek işlemde kaldırır. PII içermeyen denetim girdileri kalır. Arka planda otomatik silme çalışmaz. Yedekler, varsa dışa aktarılmış dosyalar, barındırma logları, saklama süresi ve ilgili kişi taleplerinin operasyonu ayrıca kararlaştırılır. Uygulama analitik, hata yanıtı ve bildirim içeriğine müşteri verisi eklemez. Dağıtımda ters vekil ve APM gövde/parametre kaydı da kapalı tutulmalıdır.

## İletişim ve takvim

Telefon ve WhatsApp bağlantıları kullanıcının tıklamasıyla açılır. İlan bağlantılı WhatsApp metni yalnızca ilan referansı içerir. WhatsApp Business API entegrasyonu yoktur. Randevu takvimi yetkili kullanıcıya kişisel bilgisi olmayan tekil ICS dosyası indirir. Haricî takvimde otomatik eşitleme yapmaz.

`CRM_RESEND_API_KEY`, `CRM_NOTIFICATION_FROM` ve `CRM_NOTIFICATION_TO` birlikte ayarlandığında yeni kayıt sonrası personel alıcısına genel bildirim gönderilir. Müşteri adı, iletişim bilgisi ve mesaj e-postaya taşınmaz. Sağlayıcı hatası talep kaydını geri almaz. Bu bildirim pazarlama gönderimi yapmaz ve sağlayıcı ile canlı doğrulama gerektirir. [Resend e-posta gönderme API’si](https://resend.com/docs/api-reference/emails/send-email)

Dönüşüm raporu, son 30 günde alınan talepler için tamamlanan/toplam oranını gösterir ve sonucu bilinmeyen tarihsel kayıtları dışarıda bırakır. `npm run test:db` imzalı genel talep, atama, yetki sınırı, takip, randevu, aşama, izin geri çekme ve silme akışını PostgreSQL’de test eder. Bu çalışma KVKK incelemesine hazırlıktır. Şirket veya hukuk onayı kaydı yerine geçmez.
