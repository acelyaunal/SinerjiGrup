# Sinerji Group geliştirme kuralları

Bu kurallar sonraki tüm geliştirme fazlarında geçerlidir. Başlamadan mevcut kodu, değişiklikleri ve ilgili docs belgelerini incele. Kullanıcının çalışmalarını koru. Kapsam dışı özellikleri ve gereksiz paketleri ekleme.

- App Router ve Server Components kullan. Client sınırını etkileşim gerektiren alanla sınırla. Strict TypeScript, Zod giriş doğrulaması ve tipli veri erişimini koru.
- Mobil öncelikli, klavyeyle kullanılabilir ve Türkçe öncelikli geliştirme yap. Yayına açık sayfalar sunucuda anlamlı HTML üretmeli.
- Gizli anahtarları istemciye, kod deposuna, loglara ve çıktı dosyalarına taşıma. .env.local dosyasını commit etme. Service-role anahtarını istemcide kullanma. Sunucu işlemlerinde yetkiyi doğrula ve veritabanında RLS uygula.
- Şirket bilgisi, lisans, yorum ve ilan uydurma. Demo içeriğini açıkça etiketle ve yayın indeksine alma. Üçüncü taraf ilan platformlarını izinsiz kazıma.
- Önemli mimari kararları docs/DECISIONS.md dosyasına yaz. İçerik doğrulamasını docs/CONTENT_VERIFICATION.md üzerinden takip et.
- Değişiklikleri üretim giriş noktaları üzerinden doğrula. npm run lint, npm run typecheck, npm test ve npm run build komutlarını çalıştır ve fiili sonuçları bildir.
- Onaysız deploy yapma veya dış üretim hizmetlerinde değişiklik yapma.
