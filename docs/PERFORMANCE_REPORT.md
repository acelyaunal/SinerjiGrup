# Performans denetimi

## Koşullar

Lighthouse 13.5.0, Chrome 158, Node 22.21 ve yerel macOS üzerinde production build. Her URL ve cihaz profili için iki soğuk koşu. Mobil Lighthouse varsayılan simülasyonu, masaüstü Lighthouse desktop preset’i. Sunucu loopback, gerçek CDN, Türkiye ağı ve üretim veri tabanı devre dışı. Ana sayfa, boş portföy ve iletişim aynı yapılandırmayla önce ve sonra ölçüldü. LCP ve diğer süreler saha ölçümü değildir. TBT, INP yerine raporlanmaz.

| Rota ve profil | Performans önce → sonra | LCP önce → sonra |
| --- | --- | --- |
| Ana sayfa mobil | 91–92 → 95 | 3,31–3,41 sn → 2,79 sn |
| Portföy mobil | 95 → 97 | 2,79–2,80 sn → 2,48–2,49 sn |
| İletişim mobil | 95–100 → 97 | 1,09–2,78 sn → 2,49–2,50 sn |
| Ana sayfa masaüstü | 99–100 → 100 | 0,77–0,98 sn → 0,69 sn |
| Portföy masaüstü | 100 → 100 | 0,63–0,64 sn → 0,59–0,60 sn |
| İletişim masaüstü | 100 → 100 | 0,59 sn → 0,43–0,55 sn |

Sonraki koşulda erişilebilirlik ve en iyi uygulamalar bu üç rotada 100. SEO 63–66 kaldı. Yerel dağıtımın noindex/robots kuralı bilinçli ve canlı SEO puanı sayılmaz. Mobil ana sayfa CLS 0,019, TBT 27–28 ms ve ölçülen sunucu yanıtı 3–4 ms. Yerel sunucu yanıtı Türkiye TTFB hedefini doğrulamaz. İletişimin başlangıç koşuları arasındaki fark nedeniyle bu sayfa için hız artışı çıkarılmadı.

## Değişiklikler ve paket

- Aynı İnceburun kadrajı ve boyutları için responsive AVIF, WebP fallback ve ilk görselde AVIF preload. Mobil testte tek ana görsel isteği 99.545 B → 63.798 B, masaüstü 203.066 B → 148.344 B. Sürümlü AVIF dosyaları immutable cache ile sunuluyor. Fotoğraf lisansı ve atıf korundu.
- Ağırlık ekseni korunmuş Türkçe ek glif alt kümeleri. Diğer Latince karakterler için mevcut fontlar korunuyor. Üç ölçülen rotada font aktarımı 112.532 B → 70.444 B.
- Mobil ana sayfa ağdaki sıkıştırılmış JS 149.938 B → 153.658 B. Portföy 153.225 B → 157.875 B, iletişim 153.014 B → 157.199 B. JS küçülmesi ölçülmedi. Üç rota 180 KiB bütçesinin içinde.
- Ekran üstü görsel öncelikli; diğer görseller gecikmeli. ImageKit genişlik varyantları ve otomatik format kullanılıyor. İlan videosu kullanıcı kontrollü, sessiz otomatik oynatma yok ve preload kapalı. Poster ve gerçek mobil örnekler ilk onaylı video ile doğrulanacak.
- Supabase genel sorguları sayfalı, seçili alanlı ve salt okunur; onay iptali ve güncel veri için rapor/portföy HTTP istekleri no-store. Statik genel sayfalar build’de hazırlanır. Personel ve müşteri cache’i özel. PDF bağımlılığı Node ayrıntı rotasında, harita ilk pakette yok. Yeni üçüncü taraf çalıştırma betiği eklenmedi.

## Temsili detay rotaları

İlan, rehber ve bölge detayları yalnız yerel RPC taklidiyle açıldı. Bu rotaların onaylı gerçek içeriği olmadığı için başlangıç kıyası yok. İlan örneğinde uzak galeri görseli yoktu.

| Rota | Mobil performans / LCP | Masaüstü performans / LCP |
| --- | --- | --- |
| İlan detayı | 95–97 / 2,41–2,81 sn | 100 / 0,31–0,64 sn |
| Bölge rehberi | 95 / 2,80 sn | 100 / 0,58–0,59 sn |
| Makale | 95 / 2,79–2,82 sn | 100 / 0,60–0,64 sn |

## Kalan işler

Mobil LCP 1,8 sn hedefi üç karşılaştırma rotasında tutmadı. Darboğazlar emüle mobil bağlantıda görsel ve font keşfi ile framework JS/CSS’idir. Canlı, izinli preview’da Supabase ve ImageKit ağ gecikmesi ölçülmeli. Ayrı framework ve rota paketleri LHCI bütçeleriyle izlenmeli. Üretimde yeterli veri oluşunca CrUX ve uygun izinli RUM üzerinden p75 LCP ≤1,8 sn, INP ≤150 ms, CLS ≤0,05 ve hedef bölge TTFB ≤500 ms doğrulanmalı. Lighthouse TBT ile INP iddia edilmez.

Lighthouse CI yapılandırması üç boş üretim yolunda tekrar ve JS/erişilebilirlik/CLS bütçeleri sağlar. Hesap, korumalı preview ve temsilî içerik mevcut olduğunda ek yollar eklenir. [Web Vitals ölçümü](https://web.dev/articles/vitals)

Yerel raporlar Lighthouse CLI ile alındı. LHCI yapılandırması ve GitHub işi hazır. Yerel LHCI paket kurulumu disk alanı nedeniyle tamamlanmadı ve barındırılan CI bu çalışma alanında çalıştırılmadı.

## Editoryal tasarım regresyon kontrolü

Son kapak düzeninde aynı yerel mobil koşulla bir Lighthouse 13.5 koşusu alındı. Performans 95, erişilebilirlik 100, en iyi uygulamalar 100, SEO 66, LCP 2,88 sn, CLS 0,001'in altında ve TBT 18 ms. Önceki iki ana sayfa ölçümü 2,79 sn ve 95 puandı. Tek yeni koşuyla farkın istatistiksel anlamı belirlenemez. Kapak AVIF aktarımı 63.798 B olarak kaldı. Tarayıcı aşağıdaki Sinop Merkez görselini erken yükleme eşiğinde istedi ve 45.729 B aktardı. Canlı LCP hedefi ve bölgesel ölçüm açık.
