# Sinerji Group | Sinop Gayrimenkul ve Danışmanlık

Sinerji Group’un Türkçe web sitesinde ziyaretçiler Sinop’taki satılık ve kiralık gayrimenkulleri filtreleyebilir, bölge rehberlerini inceleyebilir ve danışmanlık görüşmesi için mesaj taslağı hazırlayabilir.

[İlanlar ve fotoğraf galerileri](data/ilanlar/README.md) · [Yerel kurulum](#yerel-kurulum) · [Belgeler](#belgeler)

![Ana sayfada İnceburun Feneri ve işlem, gayrimenkul türü ve ilçeye göre portföy araması](docs/screenshots/readme/ana-sayfa.png)

## Ekran görüntüleri

| Kurumsal | Bilgi merkezi | İletişim |
| --- | --- | --- |
| [![Şirket tanıtımı, kurucu profili ve görüşme konuları](docs/screenshots/readme/kurumsal.png)](docs/screenshots/readme/kurumsal.png) | [![Bölge rehberleri ve mülkün konumu ile türünü seçerek mesaj hazırlama formu](docs/screenshots/readme/bilgi-merkezi.png)](docs/screenshots/readme/bilgi-merkezi.png) | [![İletişim kanalları, görüşme mesajı formu ve portföy başvurusu](docs/screenshots/readme/iletisim.png)](docs/screenshots/readme/iletisim.png) |

Görselleri tam boyutta açmak için üzerlerine tıklayın.

Arka plan fotoğrafları Wikimedia Commons’tan alınmış, boyutları ve kadrajları uyarlanmıştır. [İnceburun Feneri](https://commons.wikimedia.org/wiki/File:Sinop_%C4%B0nceburun_drone.jpg) (Erturkercin) ve [Sinop Merkez](https://commons.wikimedia.org/wiki/File:Sinop-Overview_from_the_peninsula.jpg) (Ertly) fotoğrafları [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) lisanslıdır.

## Portföy önizlemesi

[İlan dizininde](data/ilanlar/README.md) yayın onayı bekleyen 16 taslak ilan ve 167 galeri görseli bulunur. Supabase ayarları olmadan yerel uygulama bu taslakları [Gayrimenkul](http://localhost:3000/gayrimenkul) sayfasında gösterir. Tüm ilanlara sayfalama bağlantılarıyla ulaşabilirsiniz. Ana sayfada yalnızca öne çıkanlar yer alır.

Supabase yapılandırıldığında veritabanındaki yayınlar kullanılır. `SEO_INDEXING=true` iken dosyadaki taslaklar gösterilmez. Galeri dizinini güncellemek için `node scripts/listing-index.mts` çalıştırın.

## Yerel kurulum

Node.js 22.18 veya üzeri bir 22.x sürümü ve npm kullanın.

```sh
npm ci
npm run dev
```

[Ana sayfayı](http://localhost:3000) açın. Yerel geliştirme ve derleme için `SITE_URL` boş kalabilir.

Doğrulanmış bir HTTPS alan adı kullanacaksanız `.env.example` dosyasını `.env.local` olarak kopyalayıp `SITE_URL` değerini girin. Supabase, personel oturumu ve ImageKit ayarları için [veritabanı kurulumunu](docs/DATABASE.md) izleyin. `.env.local` dosyasını Git’e eklemeyin.

## Doğrulama

```sh
npm run lint
npm run typecheck
npm test
npm run test:db # PostgreSQL 16 yerel araçları gerekir
npm run build
npm start
```

`npm start` üretim çıktısını yerelde çalıştırır.

## Belgeler

- [Geliştirme kuralları](AGENTS.md), [yönetim paneli](docs/ADMIN.md), [CRM](docs/CRM.md) ve [Sinerji Insights](docs/INSIGHTS.md)
- [Proje kapsamı](docs/PROJECT.md) ve [yol haritası](docs/ROADMAP.md)
- [Mimari](docs/ARCHITECTURE.md), [veritabanı](docs/DATABASE.md) ve [kararlar](docs/DECISIONS.md)
- [Tasarım sistemi](docs/DESIGN_SYSTEM.md) ve [performans bütçesi](docs/PERFORMANCE_BUDGET.md)
- [Teknik SEO denetimi](docs/SEO_AUDIT.md), [SEO stratejisi](docs/SEO_STRATEGY.md), [GEO ve AEO stratejisi](docs/GEO_STRATEGY.md) ve [içerik doğrulama](docs/CONTENT_VERIFICATION.md)

## Üretim devri

- [Devir özeti](docs/HANDOVER.md), [yayın kontrolü](docs/RELEASE_CHECKLIST.md), [dağıtım](docs/DEPLOYMENT.md) ve [geri dönüş](docs/ROLLBACK_PLAN.md)
- [GEO denetimi](docs/GEO_AUDIT.md), [güvenlik](docs/SECURITY_AUDIT.md), [QA](docs/QA_REPORT.md) ve [performans](docs/PERFORMANCE_REPORT.md)
