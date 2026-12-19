# Ayrı yayın kararları ve engeller

| Sınıf | Kanıt veya işlem |
| --- | --- |
| A · Yerel | İletişim yayın sürümleri, testler, medya ve PDF korumaları. Sonuçlar proje durumunda. |
| B · Sağlayıcı | Ayrı Supabase ve ImageKit, isteğe bağlı e-posta, Auth/MFA ve restore kabulü. |
| C · Müşteri | Marka, NAP, hizmetler, iletişim alanları, portre/görsel hakları ve yayın imzası. |
| D · Hukuk ve düzenleme | KVKK, resmî faaliyet/yetki, EİDS ve taşınmaz başına onay. |
| E · Üretim | Domain, TLS/DNS, izleme, güvenlik duvarı, arama mülkü ve preview erişimi. |

## Kurumsal site

- [ ] Şirket kimliği, genel telefon/e-posta, içerik ve gizlilik onayı
- [ ] Auth/CRM/medya koşulları, erişim, geri yükleme, alan adı ve canlı operasyon kanıtı
- [ ] Ayrı kurumsal yayın kararı

## Kamuya ilan

- [ ] İşletme yetki belgesi ve EİDS erişimi
- [ ] Taşınmaz başına yetki, süre, dosya ve revizyon kaydı
- [ ] Görsel hakları, adres gizliliği ve yetkili portföy incelemesi
- [ ] Ayrı hukuk/şirket kararı ve doğrulanmış entegrasyon

İlan yayın kilidi açık kalır. Korumalı önizleme için `SG_PROTECTED_PREVIEW=true` veya Vercel Preview bant ve yerel tarama engelini etkinleştirir. Erişim doğrulamasını barındırma katmanında ayrıca zorunlu kılın. Ayrı test değişkeni, veri tabanı ve medya hesabı kullanın. Gerçek müşteri verisini taşımayın. Onaysız harici dağıtım yapılmadı.
