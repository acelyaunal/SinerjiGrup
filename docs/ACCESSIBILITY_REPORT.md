# Erişilebilirlik denetimi

Chrome ve axe ile WCAG 2.x A/AA ve WCAG 2.2 AA etiketleri kullanıldı. Sekiz genel/yönetim girişi rotası ile üç temsili ilan/rehber detayı 320, 360, 390, 430, 768, 1024, 1280, 1440 ve 1920 pikselde tek H1 ve yatay taşma için kontrol edildi. 390 ve 1440 pikselde otomatik axe ihlali raporlanmadı. Hareket azaltma ayarı açık tarayıcıyla test edildi. Klavyede atlama bağlantısı ilk odak, mobil menü Escape ile kapanıyor. Önceki arama hataları artık gerçek 404 ve okunur H1 dönüyor.

| Öncelik | Açık doğrulama |
| --- | --- |
| Yüksek | Onaylı gerçek giriş ve müşteri verisiyle yönetim paneli, bütün form hata akışları ve PDF erişilebilirliği |
| Orta | VoiceOver, NVDA, odak sırası, yüksek yakınlaştırma, dialog odak tuzağı, kontrast ve dokunma boyutlarının manuel doğrulaması |
| Düşük | Gerçek düşük bant genişliği ve iOS Safari ile hareket azaltma, fotoğraf kadrajı ve tipografik tutarlılık |

Otomatik sonuç genel WCAG 2.2 AA uygunluk iddiası oluşturmaz. Yeniden çalıştırmak için Playwright ve axe ile `node scripts/check-ui.mjs` kullanın.
