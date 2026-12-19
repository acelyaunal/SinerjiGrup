# Ön üretim QA

| Öncelik | Doğrulama | Sonuç |
| --- | --- | --- |
| Kritik | Yetki sınırları, RLS, ilan yayın engeli, editoryal yayın, CRM ve SEO migration | Yerel PostgreSQL testleri geçti |
| Yüksek | Üretim derlemesinde nav, boş portföy, gizlilik, admin anonim erişim, yükleme origin engeli ve hatalı sayfalama | Playwright ve HTTP kontrolleri geçti |
| Yüksek | Temsili ilan detayı, favori kalıcılığı, karşılaştırma tablosu, filtreli sayfalama, WhatsApp URL’si ve PDF imzası | İzole yerel veri servisi ile tarayıcı testi geçti |
| Yüksek | Gerçek sağlayıcı Auth, yetkili kullanıcı tarayıcı oturumu, uçtan uca CRM e-posta, WhatsApp, medya, gerçek ilan yayını ve onay | Üretim/preview yapılandırması olmadığı için açık |
| Orta | 11 rota × 9 genişlikte taşma ve başlık, 2 genişlikte axe, mobil menü ve atlama bağlantısı | Yerel Chrome geçti |
| Orta | Şirket metni, güncel iletişim, kişisel veri başvuru kanalı ve izin | Yayın onayı bekliyor |

Mesaj taslağı formu tarayıcıda dolduruldu ve doğrulandı. JavaScript kapalıyken gönderim düğmesi devre dışı ve iletişim bağlantısı erişilebilir. Son derlemede 390 ve 1440 pikselde ana fotoğraf kadrajı, başlık ve düzen görsel olarak incelendi. Üretim CRM teslimi sağlayıcıları bekliyor. SQL testleri rol, CRM aşaması, randevu ve içerik yazma sınırlarını kapsar. Sağlayıcı üzerinden başarı, tarayıcıda form teslimi, gerçek dosya yükleme veya tam iş akışı onayı anlamına gelmez. Statik kod kalitesi için ESLint ve TypeScript, yürütülen regresyon için Node ve PostgreSQL testleri, paketlenmiş sunucu için Next production build kullanıldı. [Erişilebilirlik](ACCESSIBILITY_REPORT.md) · [Güvenlik](SECURITY_AUDIT.md)

## Birleşik denetim

Editoryal kapak öncesi ve sonrası 390 ve 1440 piksel tarayıcı görüntüleri incelendi. Son varsayılan üretim derlemesinde 23 site içi URL tarandı, kırık bağlantı görülmedi. Özel cache, noindex, üretimde demo izolasyonu, geçersiz sayfalama, görsel cache ve JavaScript kapalı mesaj taslağı doğrulandı. [Birleşik denetim](MASTER_AUDIT.md)

## Responsive rota taraması

Yerel Chrome’da 320, 360, 390, 430, 768, 1024, 1280, 1440 ve 1920 pikselde üretim derlemesinden 37 sayfa, geliştirme sunucusundan ise ilan önizlemeleri dahil 51 sayfa tarandı. Belge düzeyinde yatay taşma görülmedi. Ana sayfanın açık mobil menüsü 568 × 320 pikselde ekran içinde kaldı. Açık gelişmiş filtreler, liste görünümü, sonuçsuz ilçe araması ve masaüstü menüsünün başladığı 1152 piksel ayrıca kontrol edildi. Bu tarama oturum gerektiren yönetim ekranlarını ve canlı veriye bağlı, yerelde erişilemeyen sayfaları kapsamaz.
