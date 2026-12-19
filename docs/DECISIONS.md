# Mimari kararlar

- **0001 · Uygulama temeli.** Next.js App Router, React, strict TypeScript ve Tailwind CSS seçildi. Node.js 22 ve npm kullanılır. Node test runner ortam doğrulamasını ek test paketi olmadan sınar.
- **0002 · Sunucu önceliği.** Statik başlangıç rotası sunucuda oluşturulur. Kurumsal sayfalar ve genel portföy varsayılan olarak sunucu tarafında işlenir. Tarayıcı bileşenleri etkileşim gerektiğinde eklenir.
- **0003 · Entegrasyon sırası.** Supabase, ImageKit, shadcn/ui ve MapLibre ilk kullanım senaryosuyla eklenir. Bu yaklaşım ilk derlemenin kimlik bilgisi gerektirmeden çalışmasını ve bağımlılık sayısının sınırlı kalmasını sağlar.
- **0004 · Dil ve indeksleme.** Kök rota Türkçe. Hazırlık ekranı noindex ve nofollow olarak işaretlenir. Canonical, sitemap ve yapılandırılmış veri doğrulanmış içerik ve alan adıyla birlikte devreye alınır.
- **0005 · Lint uyumluluğu.** Next.js 16.4.6 ESLint yapılandırmasının React, import ve erişilebilirlik eklentileri ESLint 9 gerektirir. Bu nedenle ESLint 9 kullanılır. ESLint 10’a geçiş, eklentilerin uyumluluğu güncellendiğinde yeniden değerlendirilir.
- **0006 · Üretim derleyicisi.** Yerel çalışma ortamı Turbopack’in PostCSS işçisi için gereken port kullanımını engellediği için üretim komutunda Next.js’in desteklediği Webpack seçeneği kullanılır.
- **0007 · Tasarım sistemi önizlemesi.** Ortak stiller tema kapsamına alınır. Latin ve Latin Extended değişken fontlar yerel olarak sunulur. Katalog ve konsept görseli geliştirmeye özel sayfa uzantısı üzerinden sunulur. Bu uzantı üretim rota taramasına dahil edilmez.
- **0008 · Ana sayfa ve içerik.** Yerel ve lisanslı fotoğraflar boyuta göre seçilir. Ana sayfa, rehberler ve yazılar statik oluşturulur. GET portföy araması, sunucuda doğrulanır ve yalnızca yayın için onaylanmış kayıtları süzer.
- **0009 · Görüşme ve yayın durumu.** Form, dış talep alıcısı onaylanana kadar tarayıcıda paylaşılabilir taslak hazırlar. Arama indeksi kapalı kalır. Site bilgileri sayfası taslak akışını ve fotoğraf lisanslarını açıklar.
- **0010 · Kurumsal içerik ve hizmet yayını.** Kurumsal ve iletişim verileri `src/config/company.ts` içinde kaynak ve onay tarihiyle kaydedilir. Hizmet kataloğu ile ayrıntı rotaları aynı onay filtresini kullanır. Geliştirmede etiketli taslaklar açılır. Üretimde onaysız hizmet rotaları 404 döndürür.
- **0011 · Portföy keşfi.** URL tabanlı Zod filtreleri ve aynı sunucu yayın sınırını uygulayan portföy deposu kullanılır. Favori ve karşılaştırma kimlikleri tarayıcıda tutulur. PDF Node.js rotasında üretilir. Konum yalnızca ilçe seviyesinde açılabilir.
- **0012 · Supabase sınırı.** Portföy, Genel Supabase anahtarıyla daraltılmış yayın RPC’sini kullanır. Personel oturumu, rol denetimi ve CRM erişimi RLS ile ayrılır. Galeri yüklemeleri özel ImageKit alanına imzalanır. Yetki belgeleri ayrı özel Storage alanında kalır.
- **0013 · Yönetim paneli ve yayın kilidi.** Admin işlemleri mevcut Auth ve RLS kapsamıyla çalışır. EİDS sonucu için güvenilir bir entegrasyon eklenene kadar yayın geçişi ve genel portföy görünümü veritabanında kapalıdır.
- **0014 · CRM talep kabulü.** Yayımlanan aydınlatma sürümü ve uygulamayla eşleşen sunucu sırrı genel kaydı etkinleştirir. PostgreSQL kısa süreli imzayı, tekrarı ve hız sınırını denetler. Müşteri ve isteğe bağlı izin verileri RLS kapsamındadır.
- **0015 · Sinerji Insights.** Genel içerik önceki statik örnekler yerine incelenmiş sürümler için daraltılmış Supabase sorgusunu kullanır. İlçe ve mahalle yayını etkin şirket kapsamı gerektirir. Raporlar veri temeli, yöntem ve sınırlamalarla yayımlanır.

## Teknik SEO

Dizin açılışı üretim ortamı, canonical HTTPS alan adı ve açık `SEO_INDEXING` izni gerektirir. Canonical, sosyal metadata ve sitemap ortak yayın politikası izler. Sitemap yalnızca yayımdaki veri görünümünü okur. Kategori ve arşiv sayfaları temiz sayfalama bağlantıları kullanır. Geçmiş ilan ve geçerli filtre adresleri noindex ile tarayıcıya açık kalır. Ayrıntılar [teknik SEO denetiminde](SEO_AUDIT.md) yer alır.

## GEO ve yayına hazırlık

AI arama erişimi onaya bağlıdır. Eğitim erişimi ayrı engellenir. Hukuki metinler açık yayın onayı ve sürüm gerektirir. Analitik varsayılan kapalıdır. Lisanslı fotoğraf duyarlı, sürümlü AVIF ve WebP ile sunulur. Türkçe yazı tipleri aynı değişken yazı tipinin alt kümelerini kullanır. Yönetim ve müşteri yanıtları no-store kalır.

## Faz kapanışı

Ana sayfa ve ilan bileşenlerinin editoryal yerleşimi mevcut marka ve veri sözleşmesiyle geliştirildi. Editoryal başlık anahtarlarının geçerliliği ve benzersizliği artık veritabanı yayın kuralıdır. [Birleşik denetim](MASTER_AUDIT.md)

## Şirket araştırması çalışma dosyası

Güncel durum ve yayın önkoşulları [ilgili çalışma belgesinde](COMPANY_PROFILE.md) eklenmiştir.

Şirket araştırma dosyaları yeni bir genel API yerine yöneticiyle sınırlı mevcut `site_settings` kayıtlarında düzenlenir. Belge aslı bu alanın bir parçası değildir. Genel site açıkça onaylanmış yayın izdüşümünden beslenir.

## Next.js 16 derleyici seçimi

`npm run dev` ve `npm run build` açıkça Webpack seçer. `next.config.ts` içindeki Webpack kancası, yerel disk kısıtında `BUILD_WITHOUT_WEBPACK_CACHE=true` ile derleyici önbelleğini kapatır. Turbopack bu kancayı çalıştırmaz. PDF paketleme ve dosya izleme ayrı Next.js ayarlarıdır. [Next.js 16 geçiş rehberi](https://nextjs.org/docs/app/guides/upgrading/version-16#turbopack-by-default)

## Kurucu ve kadro yayın modeli

Kadro profilleri için mevcut editoryal taslaklar, yetki ve denetim kaydı yeniden kullanılır. Genel profil okuması ve yayın onayı ayrı veritabanı fonksiyonlarıyla sınırlandırılır. Kurucunun kanonik kişi kimliği `/kurumsal/kurucumuz#person` üzerinde sabit tutulur. Insights ilişkisi yayımlanmış yazıdaki açık profil seçimine ve eşleşen yazar adına dayanır.

İlan videoları mevcut `media` ve `property_images` kayıtlarını yeniden kullanır. MP4 yüklemesi özel ImageKit alanında saklanır. Kayıt sırasında taslak durumu ve danışman yetkisi veritabanında yeniden denetlenir. İlan yayını için mevcut onay akışı geçerlidir.

Yerel ilan incelemesi mevcut portföy kartlarını, filtreleri ve detay rotasını kullanır. İlan görselleri özel GitHub deposunda data/ilanlar altında sürümlenir. Supabase yapılandırılmamış ve SEO_INDEXING açık olmayan kurulumlarda taslaklar geliştirme ve üretim derlemesinde önizlenebilir. Bu kurulumlara erişimi olan herkes taslakları görebilir. Supabase bağlıysa mevcut yayın akışı kullanılır. Görsel rotası yalnızca katalogdaki galeri kayıtlarını sunar.

Genel ve personel ekranlarının temel renk, tipografi, boşluk ve kontrol ölçüleri tasarım sistemi token’larından gelir. Koyu iç sayfa başlık yüzeyi ve genel site altbilgisi ortaktır. Ana sayfa fotoğraf yerleşimi ve veri yoğun yönetim ekranlarının işlevsel düzenleri kendi bileşenlerinde tutulur.

## Kurumsal tasarım paketi ve ortak sayfa bileşenleri

Kamuya açık rotalar ortak kapak, kurumsal sekme ve içerik genişliği kullanır. Referans paketi görsel kompozisyonu belirler, şirket ve ilan verileri mevcut doğrulanmış kaynaklardan gelir. Bilgi Merkezi ayrı arşiv bağlantılarını korur. Kurumsal giriş, tekrar eden kartlar yerine kuruluş anlatısı, kurucu paneli ve kısa bağlantı listesi kullanır.

- **Portföy işlemleri.** İlan karşılaştırması sadeleştirme kapsamında kaldırıldı. Eski karşılaştırma URL’leri portföye yönlendirilir. Tarayıcıdaki favori kayıtları aynı anahtardan okunur.

- **İlçe rehberleri.** Dokuz ilçeye doğrudan rota açılır. Kaynaklı genel rehberler şirket incelemesi tamamlanana kadar noindex sunulur. İlçe portföyü ve kira göstergesi mevcut portföy deposunu kullanır.

- **Bilgi Merkezi.** Genel karar kontrol listeleri, kaynaklarıyla birlikte dizin sayfasında sunulur. Bilgi Merkezi ana adresi, genel indeks izni etkin olduğunda makale arşivinden bağımsız olarak site haritasına alınır. Editoryal yazıların ve piyasa raporlarının inceleme koşulları korunur.

## Piyasa Analizleri arşiv adresi

Arşiv giriş adresi Bilgi Merkezi’ne kalıcı yönlendirme verir. Ziyaretçi navigasyonu ve site haritası bu arşiv adresini listelemez. Yayımlanmış raporların ayrı adresleri ve paneldeki içerik yönetimi korunur.

### Genel görüşme taleplerinin tek formda toplanması

İletişim sayfası genel görüşme taleplerinin giriş noktasıdır. Eski genel danışmanlık adresi forma kalıcı olarak yönlenir. İlan referanslı bilgi ve randevu talepleri mevcut bağlantılarını korur. CRM kaydından sonra isteğe bağlı e-posta bildirimi gönderilir. İletişim formu içeriğinin teslimi, kurumsal alıcı ve aydınlatma metni onaylandıktan sonra sunucuda ayrıca etkinleştirilir.

### Sinop ilçe rehberlerinin araştırma verisi

Dokuz rota aynı sunucu bileşenini kullanır. Araştırma paketinin JSON dosyaları derleme sırasında okunur. İlçe Markdown dosyaları, manifest ve kaynak kayıtları `research/sinop-ilce-icerikleri` altında saklanır. Kaynaklar arasında çakışma varsa editoryal olarak daha önce doğrulanmış metin tercih edilir. Merkez için kanonik rota `/bolgeler/merkez` olarak korunur. Veritabanındaki onaylı ilçe dosyaları mevcut yayın akışından gelir. Kira göstergesi en az üç doğrulanmış aktif konut ilanının talep bedelini kullanır.

### Bilgi Merkezi ve site haritası

Hizmetler, Bölgeler ve Bilgi Merkezi dizinleri kendi sunucu içeriklerini sunduğu için site haritasına alt kayıt sayısından bağımsız girer. Bilgi Merkezi mahalle kontrol listeleri ayrı URL’lerde yer alır. Bu listeler şirket onayı gerektiren bölge kayıtlarının yerine geçmez. İlan, hizmet detayı ve bölge dosyalarında mevcut yayın denetimleri sürer.
