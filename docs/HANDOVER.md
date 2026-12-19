# Sinerji Group teknik devir

**Durum.** Uygulama yerel olarak doğrulandı. Şirket ve sağlayıcı onayları açık. Genel ilan yayını teknik olarak kapalı. Üretim dağıtımı, DNS, alım ve dış sistem değişikliği yapılmadı.

| Teslim | Başlangıç noktası |
| --- | --- |
| GEO, varlık, yerel görünürlük | [GEO_AUDIT.md](GEO_AUDIT.md), [ENTITY_PROFILE.md](ENTITY_PROFILE.md), [LOCAL_SEO_CHECKLIST.md](LOCAL_SEO_CHECKLIST.md), [CONTENT_STRATEGY.md](CONTENT_STRATEGY.md) |
| Performans | [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) |
| QA, güvenlik, erişilebilirlik | [QA_REPORT.md](QA_REPORT.md), [SECURITY_AUDIT.md](SECURITY_AUDIT.md), [ACCESSIBILITY_REPORT.md](ACCESSIBILITY_REPORT.md) |
| Yayın ve operasyon | [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md), [DEPLOYMENT.md](DEPLOYMENT.md), [MAINTENANCE.md](MAINTENANCE.md), [ROLLBACK_PLAN.md](ROLLBACK_PLAN.md) |
| Yönetim ve SEO | [ADMIN_USER_GUIDE.md](ADMIN_USER_GUIDE.md), [SEO_MONITORING.md](SEO_MONITORING.md) |

**Eksik sahiplik ve yapılandırma.** GitHub depo ve Vercel hesabı/bağlantısı, üretim DNS/HTTPS alanı, Supabase proje bilgileri ve auth/yedek/ilk yönetici, ImageKit uç ve anahtarları, ayrı güçlü CRM ve giriş hız sınırı sırları, isteğe bağlı Resend ve alıcı, Search Console/Bing/IndexNow doğrulama ayarları, GBP, izleme sistemi ve izinli analitik hesabı bekliyor. Değişkenler ve kapsam [dağıtım tablosunda](DEPLOYMENT.md) listelendi. Yerel dizinde Git deposu olmadığı için branch/tag oluşturulmadı. Workflow dosyaları depoya eklendiğinde CI koşmalıdır.

**Eksik şirket onayı.** Ticari kayıt, resmî logo, ekip/ofis fotoğrafları, NAP ve saatler, hizmet/kapsam/uzmanlık, editoryal kaynak ve ilan hakları, yükümlülükler, gizlilik ve ilgili kişi kanalı.

**Sıralama.** Önce şirket ve hukuk bilgilerini tamamlayın. Sonra erişim kontrollü preview’da sağlayıcılar, rol tabanlı E2E ve geri yükleme provası. Son olarak release kontrol listesini ve üretim kararını tamamlayın.
