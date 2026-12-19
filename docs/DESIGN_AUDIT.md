# Tasarım denetimi

## Görsel yön

İnceburun fotoğrafı ile lacivert metin alanının ayrılması, az süsleme, Cormorant Garamond ve Manrope, ince sınırlar ve tek renk vurgu mevcut tasarıma editoryal kimlik veriyor. Ana sayfa hiyerarşisi masaüstünde metin ve fotoğrafı iki ölçekte gösteriyor. Mobilde metin ve iki eylem fotoğraftan önce okunuyor. Fotoğraf atıfları görünür. Genişlik, düğme odağı ve gezinme ortak tasarım bileşenlerinden geliyor. Kurumsal logo ve palet kararı açık.

| Alan | Gözlem | Öncelik ve ileri doğrulama |
| --- | --- | --- |
| Kapak ve hiyerarşi | Asimetrik fotoğraf ve tipografi güçlü. Mobilde fotoğraf ile arama arasındaki düşey mesafe arama niyetini geciktirebilir. | P2. Gerçek cihazda ilk görev süresi ve kaydırma kontrolü. |
| Gezinme | Masaüstü yatay, mobil yerel `details`. Klavye ile erişim kancaları var. | P2. Gerçek cihaz, yüksek yakınlaştırma ve ekran okuyucu. |
| Izgara ve boşluk | Ana sayfada arama şeridi ve fotoğraflı bölge anlatısı net. Arama ve diğer filtrelerde yoğun alan sayısı daha işlemsel bir görünüm yaratıyor. | P2. Filtre önceliğini gerçek kullanıcı göreviyle sınayın. |
| Portföy | Kart bileşeni fotoğraf, konum, başlık ve fiyatı ayırıyor. Boş genel envanter kart kalitesini gerçek fotoğraflarla değerlendirmeye izin vermiyor. | P0 → P2. Onaylı, farklı boyut ve kategorilerde görsel örneklerle önizleme. |
| Marka ayrışması | Gerçek Sinop fotoğrafları ayrışmayı sağlıyor. Genel güven sloganları, tekrar eden CTA dili ve boş bölümler yerel uzmanlığı sınırlı görünür kılıyor. | P2/P3. Onaylı ekip, ofis, uzman ve yerel içerik gelince hiyerarşiyi doğrulayın. |
| Erişilebilirlik | Atlama bağlantısı, odak, azaltılmış hareket ve etiketler kodda var. Otomasyon yardımcı teknolojiyle manuel değerlendirmeyi tamamlamaz. | P2. VoiceOver/NVDA, yakınlaştırma, form hatası ve kontrast. |

Kanıt: [ana sayfa](../src/app/(site)/page.tsx), [kapak ve ızgara](../src/features/home/home.css), [mobil menü](../src/components/layout/mobile-navigation.tsx), [ilan kartı](../src/features/property/listing-card.tsx). Bu denetimde tasarım kaynaklarına değişiklik yapılmadı.

## Tarayıcı kanıtı

Yerel üretim çıktısının 390×860 ve 1440×860 kapak görüntüleri incelendi. Mobilde arama başlığı ekranın altına yaklaşıyor, ilk kontrol kısmen görünüyor. Masaüstünde filtre şeridi kapaktan sonra ilk görünümün sonunda başlıyor. Fotoğraf kadrajı deniz fenerini her iki boyutta da koruyor. Sekiz rota dokuz genişlikte tarandı, yatay taşma raporlanmadı.

## Lacivert ve altın tasarım sistemi

Yerel Chrome/Playwright kontrolünde ana sayfa, arama ve koleksiyonlar, ilan detayı, hizmetler, bölgeler, editoryal dizinler, kurumsal sayfalar, formlar, hukuki sayfalar ve yönetim girişi dahil 30 adres 360, 390, 768, 1024 ve 1440 px genişliklerde sınandı. Yatay taşma, başlık sayısı, genel sayfa altbilgisi ve JavaScript/hydration hataları kontrol edildi. Klavyeyle ana içeriğe geçme, mobil menüyü Escape ile kapatma, tam ekran galeride ok tuşları, mesaj taslağı hazırlama ve ilan filtresi yerelde çalıştı.

Önce ve sonra ana sayfa, portföy ve kurumsal sayfaların ekran görüntüleri incelendi. Örnek palet çiftlerinde lacivert metin ve altın yüzey 7,39:1, açık metin ve lacivert yüzey 11,25:1, ikincil açık metin ve lacivert yüzey 9,05:1 ölçüldü. Bu değerler tüm bileşenler için erişilebilirlik sertifikası niteliğinde değildir. Canlı Supabase içeriği, oturum içi yönetim senaryoları ve saha performansı bu yerel kontrolde kapsanmadı.
