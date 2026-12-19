# Performans bütçesi

| Sınıf | Ölçüt | Hedef |
| --- | --- | --- |
| Saha p75 | LCP / INP / CLS | ≤ 1,8 sn / ≤ 150 ms / ≤ 0,05 |
| Saha p75 | Türkiye hedef bölge TTFB | ≤ 500 ms |
| Lab | Mobil Lighthouse performans ve erişilebilirlik | ≥ 95 |
| Lab | Lighthouse en iyi uygulamalar ve SEO | Koşullar uygun olduğunda 100 |
| Ağ | İlk yükleme JS, sıkıştırılmış | ≤ 180 KiB |
| Ağ | Mobil LCP görseli | ≤ 200 KiB |

Bunlar mühendislik hedefleridir. Lighthouse raporu laboratuvar koşullarını ölçer, saha p75 için trafik ve CrUX veya izinli RUM gerekir. `lighthouserc.cjs` 3 koşulu bütçelerle karşılaştırır. TBT, INP ile aynı metrik değildir. Dizin izni kapalı yerel sunucu SEO taranabilirlik kontrolünde beklenen puanı düşürür. [Ölçümler ve açık işler](PERFORMANCE_REPORT.md)

Ana sayfa kapağı dar ekranlarda kullanıcının 720 px AVIF dosyasını, geniş ekranlarda mevcut 1440 ve 1920 px lisanslı İnceburun varyantlarını kullanır. Şelale görseli geniş ekranda arka planın yalnızca bir kısmını kaplar. İlan görselleri ImageKit üzerinden uygun genişlikte ve kalite 86 ile sunulur. Yeni yüklemeler kalite 88 ile işlenir ve 4 MB sınırı gerektirirse kalite 82 kullanılır.
