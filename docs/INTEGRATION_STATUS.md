# Entegrasyon ve teknik geliştirme durumu

| İş | Kod kapsamı | Yerel kanıt | Canlı kabul ve bağlı önkoşul |
| --- | --- | --- | --- |
| Kurumsal yayın | Telefon ve e-posta için özel sürüm, iki hesapla inceleme/yayın, atomik geri alma ve işlem kaydı | SQL senaryosu [company_contact.sql](../supabase/tests/company_contact.sql) | Yetkili admin ve super_admin, şirket teyidi, önizlemede kamuya açık iletişim kontrolü |
| CRM | Kayıt, rollere göre atama, aşama, takip, randevu ve denetim | Yerel imzalı RPC testleri | Ayrı Supabase, test sırları ve aydınlatma metni. İsteğe bağlı e-posta sağlayıcısı ayrıca doğrulanır |
| ImageKit | İmzalı özel yükleme, tarayıcı ilerleme, düzenleme, URL dönüşümü | SQL medya ve PDF URL testleri | Korumalı ImageKit hesabı ve medya hakları. Gerçek teslim, geri çekme ve purge |
| Portföy PDF | Galeri, erişilebilir bağlantı, QR, marka token’ları ve uzaktaki onaylı fotoğraflar | Adres sınırı testleri | İzinli örnek fotoğrafla teslim, indirme ve QR okutma |
| Auth | SSR Supabase oturumu, sunucu rol okuma ve RLS | Yerel PostgreSQL rolleri | Gerçek önizleme Auth ve MFA |
| Yedek | Yerel dump/restore modu | Yalıtılmış PostgreSQL | Sağlayıcı, bölge, plan ve geri yükleme onayı |

İletişim sürümleri `app_private` tablosundadır. Genel RPC yalnız yayındaki telefon/e-posta çiftini döndürür. Diğer şirket, ekip, belge ve araştırma dosyaları mevcut özel alanda kalır. İlk sürüm yalnız iletişim sayfasına bağlanır. Footer, kurumsal JSON-LD ve diğer içeriklerin toplu aktarımı ayrı kontrollü kapsam gerektirir. Kanıt metni özel incelemede tutulur. Değişiklik yeni sürüm olarak girilir. Geri alma yalnız daha önce yayımlanmış onaylı sürüme uygulanır.

Yerelde kapatılan işlerin kanıtı ile harici kimlik bilgisi, müşteri onayı, hukuk ve üretim yapılandırması ayrı değerlendirilir. [Yayın engelleri](RELEASE_BLOCKERS.md)
