# Sinop — 9 İlçe / Sinerji Group Araştırma ve Codex İçerik Paketi

**Hazırlanma:** 19 Aralık 2026 · **Kapsam:** Sinop Merkez + Ayancık, Boyabat, Dikmen, Durağan, Erfelek, Gerze, Saraydüzü, Türkeli.

## Dizinler
- `01_ILCE_DOSYALARI/`: Dokuz ilçeye özel tarihçe, gezi, yaşam, gayrimenkul ve yemek araştırma metinleri; ilgili resmî kaynak URL'leri.
- `02_YORESEL_YEMEKLER/`: 12 lezzet/ürün için kapsam ve açıklama, ilçe-özel vs il-geneli ayrımı.
- `03_GORSELLER/`: **9 orijinal SVG tasarım kapağı + 9 PNG grafik önizlemesi + 12 dekoratif lezzet SVG kartı + 2 ekran görüntüsünden kırpılmış düşük çözünürlüklü gerçek fotoğraf önizlemesi**; ayrıca 19 gerçek fotoğraf/harita için fotoğraf kaynak manifesti ve `fotograflari_indir.py`.
- `04_YAPISAL_VERI/`: `ilceler.json`, `yemekler.json`, `gorsel_manifest.json`, `kaynaklar.json` — Codex veya Next.js ile kullanılabilir veri.
- `05_KAYNAKLAR_VE_LISANSLAR/`: Birincil kaynaklar ve fotoğraf telif rehberi.
- `06_CODEX_UYGULAMA/`: Detaylı Codex uygulama talimatı.
- `00_PAKET_ONIZLEME.jpg`: Dekoratif kapakların önizlemesi.

## Fotoğraf dosyası konusunda şeffaf açıklama
Bu araştırmanın yürütüldüğü ortamın dış internetten **orijinal fotoğraf dosyalarını indirme erişimi yoktur**. ZIP içinde **2 adet düşük çözünürlüklü gerçek fotoğraf önizlemesi** (kullanıcının mevcut web sitesi ekran görüntüsünden kırpılmış) bulunmaktadır. Diğer gerçek fotoğraflar için **19 tekil Wikimedia Commons sayfası bağlantısı + lisans/yaratıcı bilgisi + indirme scripti** sunulur. Fotoğraf dışı dekoratif SVG/PNG grafikler dosya olarak ZIP’in içindedir. Codex internet erişimiyle görselleri indirip doğrulayabilir. Temsili SVG/PNG'leri gerçek fotoğraf gibi göstermeyin.

## Yayın öncesi editoryal değerlendirme
- Gerçek fotoğrafların konum ve telif eşleştirmesi; her birinin kaynak sayfasını aç.
- Pazar verisi/nüfus/ulaşım süresi/etkinlik günleri uydurma.
- Özellikle Saraydüzü/Dikmen/Türkeli'nin fotoğraf havuzu sınırlı; doğrulanmış görüntü bulunana dek fotoğrafsız güçlü sayfa tasarımı tercih edilir.
- İçeriğin bir kısmı resmî kaynak özetlerinden yeniden yazılmıştır; yayından önce güncellik ve yerel doğrulama gerekir.

## Codex'e ne vereceğim?
`CODEX_PROMPT.md` dosyasının tamamını Codex'e ver. ZIP’i proje klasöründe `research/sinop-ilce-icerikleri/` olarak aç ve prompttaki yolu eşleştir.

**Önizleme:** `00_ILCE_REHBERI_TIKLANABILIR_ONIZLEME.html` dosyasını ZIP’den çıkardıktan sonra tarayıcıda açın. Yerel kapak görselleri ve metinler internet gerektirmez.
