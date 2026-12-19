# Yol haritası

1. **Proje temeli.** Başlangıç rotası, tasarım token’ları, ortam şablonu, yerel kontroller ve mimari belgeler.
2. **Kurumsal site.** Şirket kimliği ve hizmetleri doğrula. Sayfa yapısını, gezinmeyi, erişilebilir tasarım bileşenlerini ve yayın metadata’sını oluştur.
3. **Portföy ve yönetim.** SQL migration’ları, RLS, Supabase Auth, ImageKit medya akışı, portföy CRUD ve yayınlama. Konum senaryosu gerektirirse MapLibre ekle.
4. **Müşteri talepleri ve CRM.** İzinli iletişim formları, talep ataması, durum geçmişi ve erişim kayıtları.
5. **Yayın hazırlığı.** İçerik onayı, erişilebilirlik, güvenlik ve performans doğrulamaları. Yetki verildiğinde GitHub ve Vercel kurulumu, alan adı ve arama konsolu bağlantısı.

## Şirket araştırması çalışma dosyası

Güncel durum ve yayın önkoşulları [ilgili çalışma belgesinde](PENDING_MATERIALS.md) eklenmiştir.

## Güncel uygulama sırası

| Öncelik | Sınırlı teslim | Çıkış ölçütü |
| --- | --- | --- |
| P0 | Şirket ve hukuk onayı, resmî unvan ve NAP, KVKK, EİDS kanıtı, alan adı, korumalı ortam, Auth/medya ve geri yükleme | Şirket onay kaydı ve sağlayıcı kanıtı. Site ve ilan yayın kararları ayrı verilir. EİDS yoksa ilan kilidi sürer. |
| P1 | Admin taslağından açıkça onaylı şirket yayınına aktarım. Gerçek CRM alımı, atama ve bildirim. Yetkili ImageKit teslimi | Yetkili iki rolle uçtan uca test. Genel sayfa ve JSON-LD yalnız izinli alanları içerir. |
| P2 | Resmî marka ve lisanslı fotoğraflarla portföy, mobil arama ve erişilebilirlik incelemesi | Başarı ölçütü ilk görev, klavye ve ekran okuyucu, kontrollü performans bütçesi. |
| P3 | Onaylı yazar profili, bölge rehberi ve gerçek piyasa verisi. Canlı canonical, domain ve yerel varlık doğrulaması | Gerçek URL, kaynak ve görünür şema eşleşmesi. GBP ve arama araçları teyidi. |
| P4 | Belgeler/ekip için ayrı yönetim alanları gerektiğinde, onaylı CDN fotoğraflı PDF ve büyük katalog optimizasyonu | Kullanım gerekçesi, rol testleri ve yük ölçümü. |
| P5 | İngilizce sitenin kapsamı, isteğe bağlı harita/video ve gelişmiş ölçüm | İçerik yeterliliği, lisans ve gizlilik onayı. |

Bir sonraki sınırlı teslim P0 kanıtlarının toplanması ve erişim kontrollü önizleme kabulüdür. Onaylı veri gelene kadar tasarım ve genel içerik kapsamı sabittir.

Denetim sonrası yerel P0/P1 çalışmaları ve kalan sağlayıcı bağımlılıkları [entegrasyon durumunda](INTEGRATION_STATUS.md). Kurumsal yayın ile ilan yayını ayrı kabul edilir.
