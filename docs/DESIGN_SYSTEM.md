# Sinerji Group tasarım sistemi

Görsel yön, Sinop kıyısının taş, ahşap ve koyu mavi tonlarını geniş mimari fotoğraflar, ince çizgiler ve editoryal tipografiyle birleştirir. Marka onayı geldiğinde palet ve sözcük işareti güncellenebilir. Önizlemedeki fotoğraf ve ilan kartı konsept olarak etiketlenir.

## Yerel önizleme

```sh
npm run dev -- --hostname 127.0.0.1
```

[localhost:3000/design-system](http://127.0.0.1:3000/design-system) yalnızca Next.js geliştirme modunda açılır. Geliştirme sunucusunu yerel arayüzde çalıştır. Geliştirmeye özel `page.dev.tsx` uzantısı üretim rota taramasına dahil edilmez. Üretim sunucusu bu adres için HTTP 404 döndürür. Sayfa geliştirme modunda da noindex ve nofollow işaretlidir. Örnek form tarayıcı içinde doğrulanır.

## Renkler ve tipografi

Bileşenler `src/styles/design-system.css` içindeki `.sg-theme` kapsamından token alır. Yeni bir rota stil dosyasını içe aktarır ve ortak bileşenleri bu tema altında kullanır. Renk değişikliklerinde metin, odak ve kontrol sınırlarının kontrastını yeniden doğrula.

| Token | Geçici değer | Kullanım |
| --- | --- | --- |
| `--sg-primary` | `#112B3C` | Başlık, birincil eylem, koyu yüzey |
| `--sg-accent` | `#B89B69` | Lacivert üzerindeki vurgu, rozet yüzeyi |
| `--sg-background` | `#FFFFFF` | Ana yüzey |
| `--sg-white` | `#FFFFFF` | Kart, form ve diyalog yüzeyi |
| `--sg-text` | `#252A2E` | Gövde metni |

Mat altın zeminde lacivert metin kullan. Açık zeminde vurgu metni gerektiğinde ana metin rengini kullan. Dekoratif çizgi, kontrol sınırı, odak ve hata renkleri ayrı semantik token’lardan gelir.

Cormorant Garamond başlıkları, Manrope gövde ve arayüzü taşır. Değişken WOFF2 dosyaları yerelden sunulur. Tarayıcı Latin ve Latin Extended alt kümelerini `unicode-range` ile seçer ve `font-display: swap` sayesinde metni hemen oluşturabilir. Türkçe karakterler dahildir. Fontsource Variable 5.3.0 kaynak dosyalarının SIL OFL lisansları `src/styles/fonts` altında bulunur.

## Izgara ve bileşenler

Akışkan `clamp()` ölçekleri başlık boyutlarını, yatay kenar boşluklarını, bölüm aralıklarını ve sütun aralığını yönetir. `Container` 90 rem üst genişliği kullanır. Önizlemede dar ekran tek sütundur. 48 rem üzerinde iki sütun, yatay masaüstü menüsü ve bölünmüş kapak görünümü açılır.

| Alan | Bileşenler |
| --- | --- |
| `components/layout` | `Header`, `DesktopNavigation`, `MobileNavigation`, `Footer`, `Container` |
| `components/ui` | `Heading`, `Text`, `Button`, `ButtonLink`, `Breadcrumbs`, `FormField`, `Badge`, `Dialog`, `Skeleton`, `EmptyState`, `ErrorState` |
| `components/sections` | `SectionHeading`, `ServiceCard` |
| `components/property` | `PropertyCard` |

Gezinme için bağlantı, form ve uygulama eylemleri için düğme kullan. Başlık seviyesini belgenin hiyerarşisine göre seç ve görsel boyutu ayrı belirle. Görsellerde duyarlı boyutlar ve içeriğe uygun alternatif metin kullan. Portföy görsellerine gerçek ilanlarda doğrulama ve yayın onayı uygula.

## Erişilebilirlik

Atlama bağlantısı, görünür klavye odağı, en az 44 px yüksekliğinde ana kontroller, alanlarla ilişkilendirilmiş yardım ve hata metinleri, metinle ifade edilen durumlar ve azaltılmış hareket tercihi desteklenir. Mobil menü klavyeyle açılır ve Escape ile kapanır. Yerel `dialog` arka planı devre dışı bırakır, odağı içeride yönetir ve kapanışta açan düğmeye döndürür. Otomatik kontroller, WCAG 2.2 AA değerlendirmesinin bir parçasıdır. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Konsept görseli

`src/features/design-preview/coastal-residence.webp` yerleşik ImageGen ile üretildi ve 1440 px genişliğinde WebP olarak kaydedildi. Kullanılan istem aşağıdadır.

> Landscape editorial architectural photograph for a Turkish corporate design system preview. An imagined contemporary stone and timber coastal residence on the rocky Black Sea shore inspired by Sinop, Türkiye, with deep blue water, pine silhouettes, warm limestone textures and soft overcast morning light. Low horizontal architecture, framed from shore level, building biased right with ocean and horizon on the left, realistic documentary photography, subtle film grain, restrained navy and limestone palette. No people, lettering, logos, watermark or recognizable real property.

## Tarayıcı kontrolü

Chrome’da 320×800, 390×844, 768×1024 ve 1440×1000 boyutlarında yatay taşma, menü geçişi, Türkçe fontlar ve görsel yükleme kontrol edildi. Klavyeyle ana içeriğe geçiş, mobil menü, diyalog odağı ve form doğrulaması denendi. Bu dört boyutta önizleme ve açık diyalog için çalıştırılan axe kontrolleri ihlal bildirmedi.

[Tam sayfa mobil](screenshots/tasarim-mobil.png) · [Tam sayfa tablet](screenshots/tasarim-tablet.png) · [Tam sayfa masaüstü](screenshots/tasarim-masaustu.png)

## Editoryal ana sayfa

İnceburun fotoğrafı kapak alanını doldurur. Başlık ve açıklama mobilde alt, masaüstünde sol bölgede fotoğrafın üzerine yerleşir. Koyu geçiş beyaz metnin okunmasını sağlar. Kapakta kullanıcının sağladığı AVIF ve fotoğrafın yer adı bulunur. Lisanslı bölge fotoğraflarının kaynak bilgisi kendi görselinin altında kalır. Arama ortak sayfa ızgarasına hizalanır. Bölge bölümünde kullanıcının gönderdiği şelale fotoğrafı arka planı doldurur. Destekleyen tarayıcılarda fotoğraf kaydırmayla birlikte hafifçe hareket eder. Azaltılmış hareket tercihinde fotoğraf sabittir. İlçeler metin olarak listelenir ve yayımlanmış rehberler ayrı bağlantılarla sunulur. İlan kartları görsel, konum, başlık ve fiyatı çizgisel düzende sunar. Palet, tipografi, mevcut erişilebilirlik kancaları ve veri kapıları korunur.

### Ana sayfa yazı ölçeği ve arama

Ana sayfanın başlık ve bölüm boşluğu değerleri yerel token’larla ayarlanır. Kapak fotoğrafı ekran oranına göre odak noktası korunarak kadrajlanır. Aramada işlem, taşınmaz türü ve ilçe ilk sırada. İşlem alanı, klavyeyle gezilebilen radyo seçenekleri gösterir. Masaüstünde arama düğmesi aynı sırada, mobilde tam genişliktedir. Mahalle ve fiyat aynı formdaki klavyeyle açılan ayrıntı bölümünde. Arama, mevcut GET filtre sözleşmesini kullanır.

## Kurucu ve kadro

Kurucu için asimetrik editoryal düzende kimlik ve bağlantılar dar bir kolonda, biyografi ve kanıtlanmış mesleki bölümler geniş kolonda yer alır. Daha dar ekranlarda kolonlar doğal okuma sırasında tek kolona döner. Kurucu portresi profil kartında bir kez gösterilir ve sabit en boy oranı kullanılır. Portresiz profillerde dekoratif görsel yerine mevcut serif tipografi kullanılır.

### Ortak sayfa hiyerarşisi

Ana sayfada kapak ve arama aynı kenar çizgilerine oturur. İnceburun fotoğrafı ayrı bir alanda, lisansı görselin altında kalır. İşlem, tür ve ilçe aramanın birincil alanlarıdır. Mahalle ve fiyat klavyeyle açılan ayrıntıda, gönderme düğmesi ayrı eylem satırındadır. Portföy boşsa durum tek satırla gösterilir. Portföy, kurumsal sayfalar ve Bilgi Merkezi ortak başlık ölçeğini ve açık zeminli giriş düzenini kullanır.

### Sinerji Group logosu

Üst menüde şeffaf yıldırımlı Sinop Sinerji logosu, alt menüde şirket alt satırını içeren şeffaf logo kullanılır. Her iki görsel doğal en boy oranıyla WebP olarak sunulur.

### Site başlığı ve altbilgi

Lacivert üst menü, logo ve gezinme için 5,6–6,65 rem yüksekliğinde yer ayırır. Masaüstünde logo, aralıkları ekran genişliğine göre artan gezinme bağlantıları ve altın renkli danışmanlık eylemi üç hizalı alana yerleşir. Mobil menü site genişliğinde açılır ve Escape ile kapatıldığında odağı menü düğmesine döndürür. Altbilgi marka ve sosyal bağlantıyı sayfa bağlantılarından ayırır. Site bilgileri alt satırdadır. Ortak görüşme bandı alt menünün başında bir kez gösterilir. Sağ alttaki yuvarlak WhatsApp bağlantısının yanında ilk yüklemede kısa süreli bir karşılama mesajı belirir.

Portföy filtresinde işlem, kategori, ilçe ve fiyat ilk sıradadır. Mahalle ve taşınmaz ayrıntıları klavyeyle açılan gelişmiş filtrelerde bulunur. Sıralama sonuç çubuğundan yapılır ve seçili filtreleri taşır. Üst iletişim şeridi onaylı telefonları tıklanabilir bir grup olarak, sağda ise mevcut site dilini gösterir. Destekleyen tarayıcılarda arama, portföy filtreleri ve genel form seçim listeleri beyaz zemin ve lacivert seçim durumuyla açılır. Diğer tarayıcılarda yerel seçim denetimi kullanılır.

Ana menü kaydırırken ekranın üstünde kalır ve aşağı kaydırıldığında kompaktlaşır. Sayfanın başına yaklaşınca normal yüksekliğine döner. Azaltılmış hareket tercihinde yükseklik geçişi animasyonsuzdur.

İlan kartları beyaz, ince çerçeveli ve ortak fotoğraf oranına sahiptir. Başlık, fiyat, özellikler ve işlem düğmeleri kartın içinde yer alır. Ana sayfadan favorilere doğrudan geçilebilir. Favori seçimi hesap gerektirmez ve aynı tarayıcının yerel depolamasında saklanır.

Görüşme konuları, danışmanlık talebi bağlantısıyla birlikte tam genişlikte bir kart ızgarasında sunulur. Çalışma yaklaşımı ayrı bir lacivert panelde yer alır. İçerik dar ekranda tek sütuna iner.

Kurumsal ana sayfada alt sayfa bağlantıları ortak kurumsal menüde toplanır. Kuruluş özeti ve kurucu portresi aynı bölümde yer alır. Alt sayfalar ortak başlık alanını, etkin sayfa göstergeli kurumsal menüyü ve dar ekranda tek sütuna dönen içerik panellerini paylaşır. Kurucu profilinde önce biyografi ve zaman çizelgesi, ardından kaynak ve görüşme bağlantıları gelir.

## Ortak sayfa yüzeyleri

`src/styles/design-system.css` lacivert ve altın renk skalalarını, açık ve koyu yüzeylerdeki metin renklerini, 90 rem kapsayıcı sınırını, boşluk ölçeğini, kontrol yüksekliğini ve köşe yarıçaplarını tanımlar. Birincil eylemler altın zemin ve lacivert metin kullanır. İkincil eylemler kenarlıklı veya altı çizili olarak sunulur. Ana kapak kendi fotoğraf kompozisyonunu korur. Kurumsal sayfalar, gayrimenkul arama ve detay ekranları, editoryal dizinler, yazılar ve okuma sayfaları ortak kompakt lacivert `.sg-page-hero` yüzeyini kullanır. Çalışma alanları beyaz kalır. Yoğun yönetim ekranları aynı token’ları kullanır ve kendi iş akışına uygun yerleşimi korur.

Tüm genel sayfalarda üst iletişim şeridi, geçerli konumu belirtilen sabit navigasyon ve Instagram görüşme çağrısını içeren altbilgi paylaşılır. Editoryal, bölge ve portföy kartlarının içerik düzenleri ayrıdır. Alan, liste ve kart hareketi azaltılmış hareket tercihini gözetir. Dil seçicisinde mevcut Türkçe sürüm sunulur.

## İlan detay sayfaları

`/portfoy/[slug]` tüm ilanlar için konum yolu, fotoğraf galerisi, öne çıkan teknik bilgiler, bölüm bağlantıları ve özet panelini ortak şablondan sunar. Galeri görsel sayısına uyum sağlar. Tam ekran görünüm fotoğrafı kırpmadan gösterir ve kapandığında odağı açan düğmeye geri verir. Teknik alanlar taşınmaz türüne göre, konum ve iletişim kartları ilgili yayın koşulları sağlandığında görüntülenir.

İlan detayında danışman ataması bulunmadığında kurucu kartı şirketin ofis iletişimini gösterir. Yerel önizlemedeki konum bağlantısı yalnızca ilçe ölçeğinde açılır. Galeri sayacı kaynak dosyalara dayanır. Eksik temel bilgiler “Belirtilmedi” olarak gösterilir.

## Genel site ve referans paketi

- Ana referanslar 01–07 ana sayfa ve ortak altbilgiyi, 08–09 portföy ve ilan detaylarını, 10–11 hizmet ve bölge dizinlerini, 12–16 kurumsal alt sayfaları, 17 iletişimi tanımlar. Kurumsal giriş, alt sayfalardaki bileşenlerle özgün bir editoryal düzende kurulur.
- `PageHero` ortak koyu kapak yapısını taşır. Mimari varyant mevcut fotoğrafı duyarlı boyutta sunar. Sinop fotoğraflı kapaklar ve içerik görselleri kendi kaynak atıflarını korur.
- `TabNav` kurumsal bölümler ve bilgi merkezi için normal bağlantılar ve `aria-current` kullanır. Sayfa içi ilan bölümleri ayrı bağlantılardır.
- Genel site aynı 100 rem içerik sınırını ve akışkan kenar boşluklarını kullanır. Beyaz içerik yüzeyleri ile lacivert kapaklar, altın vurgu ve profil panelleri ayrılır.

Genel site sayfa yolu satırını göstermez. `Breadcrumbs` bileşeni mevcut sayfa ve yol JSON-LD verisini üretir. Görsel örnek yalnızca geliştirme önizlemesinde gösterilir.

Kamuya açık sayfalarda kutulu eylemler ve etkin sekmeler lacivert dolgu ile altın alt çizgiyi paylaşır. WhatsApp bağlantısı aynı stili kullanır ve dar ekranlarda erişilebilir adı olan ikon düğmesine dönüşür.

Danışmanlık talebi sayfası ortak mimari kapağı, görüşme adımlarını, şirket iletişim kanallarını ve formu bir araya getirir. Geniş ekranlarda form ve süreç bilgisi yan yana, mobilde alt alta yerleşir. Taslak sürümünde açıklama alanı 500 karakterle sınırlıdır ve canlı sayaç gösterir. CRM formu etkin olduğunda mevcut gönderim ve aydınlatma akışı kullanılır.

Ortak altbilgi, mimari görselli görüşme çağrısı, şirket ve iletişim alanı, üç bağlantı sütunu ve site bilgileri satırından oluşur. Hizmet detayları yalnızca onaylı katalogdan listelenir.

Bilgi Merkezi, İnceburun fotoğrafı ve altın vurgu içeren lacivert bir başlıkla açılır. Sekmeler ve rehberler beyaz zemindedir. İlk rehber başlangıçta açıktır. Adımlar geniş ekranlarda üç sütuna, mobilde tek sütuna yerleşir. Sık sorulan konular ikonlu başlık satırlarıdır. Her satır tıklamayla veya klavyeyle açılır ve metin, adımlar ile kaynaklar başlığın altında görünür. Kontrol listeleri ve bölge rehberleri için doğrudan bağlantılar bulunur. Yayımlanan yazılar düz arşiv listesinden kendi sayfalarında açılır.

Dokuz ilçe rehberi aynı şablonu kullanır. Kaynak künyeli ilçe kapağını bölüm navigasyonu, ulaşım notları, gezi, yöresel lezzetler, kira verisi ve portföy izler. Geniş ekranda eşleştirilmiş bölümler yan yana, mobilde tek sütunda gösterilir.
