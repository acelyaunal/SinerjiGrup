# Üretime hazırlık

**Vercel ve GitHub.** Özel GitHub deposu, korumalı `main`, zorunlu CI ve onaylı değişikliklerden release tag. Vercel’de Next.js algılama, Node 22, `npm ci` ve `npm run build`. Preview için erişim koruması, ayrı Supabase ve ImageKit, sentetik veri ve kapalı `SEO_INDEXING`. Vercel Functions ve Supabase’i birbirine yakın seçin. Frankfurt adaydır, Türkiye’den TTFB ölçün ve veri işleme bölgesi onayı alın. [Vercel bölgeleri](https://vercel.com/docs/regions) · [Dağıtım koruması](https://vercel.com/docs/deployment-protection)

| Değişkenler | Yapılandırma |
| --- | --- |
| `SITE_URL` | Onaylı canonical HTTPS kökü |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Ortama ait Supabase projesi ve yayımlanabilir anahtar |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Ortama ait HTTPS ImageKit teslim alanı |
| `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY` | Yükleme imzası. Özel anahtar yalnız sunucu |
| `ADMIN_LOGIN_RATE_SECRET`, `CRM_INTAKE_SECRET` | Ortama özel güçlü sunucu sırları. CRM sırrı, SQL imza yapılandırmasıyla eşleşmeli |
| `CRM_RESEND_API_KEY`, `CRM_NOTIFICATION_FROM`, `CRM_NOTIFICATION_TO` | İsteğe bağlı bildirim. Gönderici alanı ve alıcı teyit edilmeli |
| `SEO_INDEXING`, `SEO_AI_SEARCH` | Dizin ve isteğe bağlı AI arama botu onayı |
| `SEO_GOOGLE_VERIFICATION`, `SEO_BING_VERIFICATION`, `SEO_INDEXNOW_KEY` | Ayrı mülk ve isteğe bağlı bildirim anahtarı |

Service-role anahtarı uygulamada kullanılmamalı. Yerel sırlar, ortam değerleri ve anon olmayan anahtarlar depoya veya loga girmemeli. Geçici disk kısıtında yerel derleme `BUILD_WITHOUT_WEBPACK_CACHE=true` seçeneğiyle alınabilir.

**Supabase.** Migration’ları boş preview DB’de sırasıyla uygulayın. Üretimden önce anonim erişim, danışman RLS, yönetici, taslak ve CRM senaryolarını tekrarlayın. Gerçek veritabanı seed yüklemesi yapmayın. Genel kayıt kapalı, personel davet kontrollü. Auth Site URL ve kesin callback adreslerini onaylayın, üretimde wildcard kullanmayın. İlk yönetici davet UUID’sini güvenli şekilde `profiles` rolüne eşleyin. MFA ve oturum iptali doğrulansın. CRM kapısı için onaylı sürümlü bildirim ve imza sırrı gerekir. Planın yedek/PITR kapsamını ve ayrı projeye geri dönüşü test edin. [Supabase yedekleri](https://supabase.com/docs/guides/platform/backups)

**ImageKit.** Anahtar, HTTPS uç, izinli origin ve klasörleri ortama göre ayırın. İmzalı yükleme, taslak dosya gizliliği, erişim ve AVIF/WebP teslimini doğrulayın.

**Alan adı.** www veya kök adresini şirket seçer. Vercel'in projeye verdiği DNS değerlerini kullanın, mevcut MX’i koruyun, HTTPS ve tek adımlı kalıcı alias yönlendirmesini doğrulayın. Robots, sitemap, favicon, sosyal kart, Search Console/Bing ve IndexNow için [SEO operasyonu](SEO_MONITORING.md).

### İletişim formunun e-posta teslimi

Genel talepler `/iletisim#iletisim-formu` üzerinden alınır. Form için Supabase, `CRM_INTAKE_SECRET` ve yayındaki onaylı CRM aydınlatma metni gerekir. Talep önce CRM’e kaydedilir.

- `CRM_RESEND_API_KEY` değerini sunucu ortamına ekleyin. `CRM_NOTIFICATION_FROM` için Resend’de doğrulanmış alan adındaki göndericiyi, `CRM_NOTIFICATION_TO` için müşterinin belirlediği kurumsal posta kutusunu kullanın.
- E-posta aktarımı aydınlatma metninde ve şirketin veri işleme akışında onaylandıktan sonra `CRM_NOTIFICATION_INCLUDE_MESSAGE=true` ayarlayın. Bu ayar sadece İletişim formu için mesajı, adı ve girilen iletişim bilgilerini teslim eder. Diğer taleplerde standart CRM bildirimi kullanılır.
- Yayına almadan önce bir test talebinin CRM’e kaydını, onaylı gelen kutusuna ulaşmasını ve e-postaya yanıt adresini kontrol edin. E-posta sağlayıcısının hata vermesi halinde talep CRM’de saklanır.
