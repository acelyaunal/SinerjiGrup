# Sinerji Group Digital Platform

Sinop odaklı kurumsal platformun başlangıç projesi. Kök sayfa Türkçe kurumsal ana sayfayı, portföy aramasını ve bölge rehberlerini sunar. Marka ve yayın onayı tamamlanana kadar arama indeksine kapalıdır.

## [İlanlar ve fotoğraf galerileri](data/ilanlar/README.md)

İlanlara GitHub üzerinden yukarıdaki bağlantıyla ulaşabilirsiniz. Projeyi Supabase ayarları olmadan çalıştırdığınızda önizleme [Gayrimenkul](http://localhost:3000/gayrimenkul) sayfasında açılır. Tüm ilanları görmek için sayfalama bağlantılarını kullanın. Ana sayfada yalnızca öne çıkanlar gösterilir.

Supabase yapılandırıldığında veritabanındaki yayınlar kullanılır. `SEO_INDEXING=true` iken dosyadaki taslaklar gösterilmez. Galeri dizinini güncellemek için `node scripts/listing-index.mts` çalıştırın.

## Yerel kurulum

Node.js 22.18 veya üzeri bir 22.x sürümü ve npm kullan.

```sh
npm ci
npm run dev
```

Uygulama http://localhost:3000 adresinde açılır. Doğrulanmış bir HTTPS alan adı kullanıldığında .env.example dosyasını .env.local olarak kopyalayıp SITE_URL değerini gir. Boş değerle yerel geliştirme ve derleme çalışır. Supabase, personel oturumu ve ImageKit ayarları için veritabanı belgesindeki yerel kurulum adımlarını izleyin.

## Doğrulama

```sh
npm run lint
npm run typecheck
npm test
npm run test:db # PostgreSQL 16 yerel araçları gerekir
npm run build
npm start
```

npm start üretim çıktısını yerelde çalıştırır.

## Belgeler

- [Geliştirme kuralları](AGENTS.md) ve [yönetim paneli](docs/ADMIN.md) ve [CRM](docs/CRM.md) ve [Sinerji Insights](docs/INSIGHTS.md)
- [Proje kapsamı](docs/PROJECT.md) ve [yol haritası](docs/ROADMAP.md)
- [Mimari](docs/ARCHITECTURE.md), [veritabanı](docs/DATABASE.md) ve [kararlar](docs/DECISIONS.md)
- [Tasarım sistemi](docs/DESIGN_SYSTEM.md) ve [performans bütçesi](docs/PERFORMANCE_BUDGET.md)
- [Teknik SEO denetimi](docs/SEO_AUDIT.md), [SEO stratejisi](docs/SEO_STRATEGY.md), [GEO ve AEO stratejisi](docs/GEO_STRATEGY.md) ve [içerik doğrulama](docs/CONTENT_VERIFICATION.md)

## Üretim devri

- [Devir özeti](docs/HANDOVER.md), [yayın kontrolü](docs/RELEASE_CHECKLIST.md), [dağıtım](docs/DEPLOYMENT.md) ve [geri dönüş](docs/ROLLBACK_PLAN.md)
- [GEO denetimi](docs/GEO_AUDIT.md), [güvenlik](docs/SECURITY_AUDIT.md), [QA](docs/QA_REPORT.md) ve [performans](docs/PERFORMANCE_REPORT.md)
