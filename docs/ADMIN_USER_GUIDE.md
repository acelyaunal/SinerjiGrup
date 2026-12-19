# Yönetim paneli rehberi

1. Davetli hesabınızla `/admin/login` üzerinden giriş yapın. Roller ve dışa aktarma yetkisi kişiye özel olmalı.
2. Portföy taslağı oluşturun, fotoğraf alt metnini ve kullanım hakkını doğrulayın. CSV önizlemesinde eşleşmeleri kontrol edin. Resmî yetki ve ayrı yayın onayı gelene kadar ilan yayın kapalıdır.
3. Talebi danışmana atayın, aşama ve takip tarihini kaydedin. Randevuyu planlayın veya iCalendar olarak indirin. CRM dosyalarını iş amacı dışında paylaşmayın.
4. Editoryal içerikte kaynak, uzmanlık ve bölge kapsamını kaydedin. Yönetici son sürümü onaylar. SEO başlık/açıklaması ve site içi yönlendirmeler ayrı ekrandadır.
5. Veri başvurusunda kimliği güvenli kanaldan doğrulayın. Talebi kaydedip yetkiliye yönlendirin. Pazarlama iptali, saklama tarihi ve hukuki bekletmeyi işleyin. Silme yalnız yetki ve koşullar uygunsa uygulanır. [CRM](CRM.md)

## Yerel, şifreli ilan taslakları

Geliştirme sunucusundaki `/personel/giris` ekranı, `.env.local` içindeki
`LOCAL_LISTING_PASSWORD` ve rastgele `LOCAL_LISTING_SESSION_SECRET` ile
etkinleşir. Yalnızca localhost üzerinden kullanılabilir. Üretimde personel
bağlantıları Supabase Auth ekranlarına yönlenir.

Yeni ilan formu başlık, işlem türü, TL fiyatı, konum, açıklama ve isteğe bağlı
bir fotoğraf alır. Kayıtlar `.local/personel-taslaklari` içinde saklanır ve
panelden okunabilir. Bu kayıtların Supabase’e aktarımı ve genel portföy yayını
ayrı yönetim akışlarıdır.
