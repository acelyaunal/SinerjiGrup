# Mimari

Next.js App Router ve React Server Components varsayılan uygulama modeli. Rota dosyaları sayfa birleştirme ve metadata ile ilgilenir. Etkileşim gerektiren harita, filtre veya form gibi alanların Client Component sınırı bileşen seviyesinde tutulur.

| Dizin | Sorumluluk |
| --- | --- |
| src/app | Rotalar, layout ve metadata |
| src/components | UI, yerleşim, bölümler, portföy ve admin bileşenleri |
| src/features | İş alanları ve kullanım senaryoları |
| src/lib | SEO, Supabase, ImageKit, analitik ve doğrulama adaptörleri |
| src/config, src/types, src/hooks | Yapılandırma, paylaşılan tipler ve istemci kancaları |
| src/styles, src/content, src/i18n | Tasarım token’ları, içerik ve dil kaynakları |
| supabase, tests | SQL migration’ları ve otomatik kontroller |

Türkçe kök rotada sunulur. İngilizce geldiğinde ayrı dil rotaları, çevrilmiş içerik ve eş sayfalar için hreflang eklenir. Sunucu işlevleri harici veriyi Zod ile doğrular. Supabase tipleri migration’lardan üretilir. Sunucuya özel modüllerde gizli erişim kodu istemci import zincirinden uzak tutulur. Genel içerik cache edilebilir, oturuma özel yanıtlar ve CRM kayıtları ortak cache’e girmez.

Kurumsal, hizmet ve iletişim yüzeyleri ortak site yerleşimini ve tasarım token’larını kullanır. Hizmet ayrıntılarının metadata ve statik rota listesi aynı yayın filtresinden beslenir. Kurumsal ve hizmet metinleri ile yerel SSS açıklamaları SSR HTML içinde yer alır. Mesaj taslağı etkileşimi istemci bileşeninde çalışır. JavaScript kapalıyken sosyal profil bağlantısı kullanılabilir.

## Gayrimenkul keşfi

Arama, detay, anasayfa, benzer ilanlar ve PDF aynı sunucu tarafı `PropertyRepository` sözleşmesini kullanır. Supabase adaptörü bu sözleşmenin sorgu, sayfalama ve tekil kayıt yöntemlerini devralabilir. Konut, ticari ve arazi alanları `kind` ile ayrılır. Genel veri modelinde mal sahibi alanı, açık adres, parsel bilgisi ve hassas koordinat bulunmaz. Onaylı danışman iletişimi yalnızca iş kanalı olarak saklanır.

Taslak, doğrulama bekleyen ve arşivlenmiş kayıtlar keşifte, ayrıntı ve broşür rotalarında görünmez. Yayında, rezerve, satılmış ve kiralanmış doğrulanmış kayıtlar görünür. Satılmış ve kiralanmış kayıtlar başvuru çağrısı göstermez. Temsili kayıtlar yalnızca Next.js geliştirme modunda yüklenir.

Favori ilan seçimleri tarayıcıda saklanır. Sonuç sayfası, URL’deki kimlikleri aynı yayın filtresiyle tekrar çözer. Harita bağlantısı yalnızca ilçeyi açar ve başlangıç paketinde harita kütüphanesi yoktur. PDFKit yalnızca Node.js broşür rotasında çalışır. Broşür görseli onaylı yerel medya dosyasından alınır. CDN’e geçildiğinde broşür için onaylı medya kaynağı ayrıca tanımlanmalıdır.
