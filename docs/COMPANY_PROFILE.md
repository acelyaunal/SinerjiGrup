# Şirket profili ve merkezi kayıt

1 Aralık 2026 tarihli çalışma dosyası `src/content/company/research.ts` içinde sunucuya özeldir. Marka Sinerji Group. Alternatif adlar, ticari unvan, iki telefon, WhatsApp, kuruluş yılı, ortaklık yapısı, ofis adresi ve dil bilgileri kanıt durumlarıyla kaydedildi. Ana ve alternatif numaralar yalnız yetkili inceleme için E.164 biçiminde tutulur. WhatsApp ve tel bağlantıları doğrulanmış numaradan türetilir. Alındığı belirtilen rehber kaydı güncel ofis kanıtı değildir.

Eksik alanlar `null`. Araştırma, doğrulama ve yayın ayrı alanlar. Bir kaydın dış kaynakta görünmesi müşterinin yayına izin verdiğini göstermez. Site, mevcut `src/config/company.ts` yayın izdüşümünü kullanır. `/admin/ayarlar` yöneticilere yedi çalışma dosyasını tek tek oluşturma ve düzenleme olanağı verir. Aynı anahtar tekrar oluşturulduğunda eski çalışma korunur. Özel kayıtlar genel sayfalara, JSON-LD’ye ve sitemap’e bağlanmaz. [Kaynak denetimi](COMPANY_RESEARCH.md)

## Faz doğrulaması

Lint, TypeScript, 19 Node testi ve üretim derlemesi geçti. PostgreSQL 16 testleri yönetici oluşturma/düzenleme, içerik editörü kısıtı ve anonim erişim yasağını doğruladı. 135 oluşturulmuş HTML/RSC ve istemci JS dosyasında özel iletişim, adres, belge numarası, ekip ve slogan örnekleri bulunmadı. Yönetim arayüzünde canlı Supabase oturum doğrulaması ve resmî belge sorgu sonucu bu kapsamda alınmadı.
