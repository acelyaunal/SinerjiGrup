# CRM kabul testi

## Yerel

`npm run test:db` geçici PostgreSQL, sentetik müşteriler ve yerel test anahtarı kullanır. SQL imzalı iletişim ve danışmanlık/mülk sahibi akışları, tekrarlanan kimlik ve nonce, geçersiz alan, kota, başarısız lead yazımında müşteri geri alma, atama, aşama, takip, randevu, audit ve anonim/diğer danışman ayrımını denetler. Genel ilan sorgusunun yayımlanmamış bir ilanı bağlamaması beklenir. İlan kilidi test için açılmaz.

## Yetkili önizleme

1. Ayrı Supabase projesi, yayımlanabilir anahtar, sadece o ortama ait CRM imza sırrı ve onaylı test aydınlatması tanımlanır. Gerçek müşteri verisi kullanılmaz.
2. İletişim, danışmanlık ve mülk sahibi formlarında geçerli, geçersiz, honeypot ve tekrar senaryolarını çalıştırın. Başarılı isteği CRM’de bulup danışmana atayın. Danışman aşamayı günceller, faaliyet ve randevuyu kaydeder. Diğer danışmanın erişimi reddedilmeli.
3. Üretim dışı bir alıcıyla bildirim sağlayıcısını doğrulayın. Sağlayıcı kesintisinde genel yanıt ve teknik günlükleri, kişisel veri içermeden kontrol edin.
4. İlan talebinde reddedilen kapalı akış doğrulanır. Olumlu ilan senaryosu yalnız resmî yetkilerle ayrıca kabul edilir.
