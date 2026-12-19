# Bakım ve izleme

| Sıklık | Kontrol |
| --- | --- |
| Günlük | Ana sayfa ve aramanın erişimi, 5xx, form ve CRM gönderim hatası |
| Haftalık | Auth ve rol olayları, silme başvuruları, yaklaşan yayın yetkileri, CDN hataları |
| Aylık | Kilitli bağımlılık taraması, bölge gecikmeleri, medya hakları ve dizin örneklemi |
| Yayın/geri dönüş | RLS, uçtan uca alım, p75 Web Vitals, ImageKit ve yedek geri yükleme |

Hata olayında zaman, rota şablonu, durum ve istek kimliği yeterlidir. Form gövdesi, parametreler, çerezler, anahtarlar ve müşteri bilgisi kaydedilmez. Uptime ve hata izleme hesabı seçilince anonim olaylar bağlanır. Dönüşümler başarılı ve tekilleştirilmiş CRM kayıtlarından ölçülür. Zorunlu olmayan istemci ölçümü yalnız izin süreci açıldığında çalışır.
