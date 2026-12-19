# Sinerji Insights

Genel dizinler `/bilgi-merkezi`, `/piyasa-analizleri` ve `/bolgeler` adreslerinde açılır. Editoryal ayrıntılar yayımlanan ve inceleme kaydı bulunan sürümlerden sunulur. Genel ilçe rehberlerinin görünürlüğü aşağıda açıklanır. Önceki kısa yazı ve bölge adresleri, onaylı karşılığı varsa yeni adrese kalıcı yönlenir. Karşılık henüz onaylanmadıysa ilgili dizine geçici yönlenir.

## Yer adları ve kaynaklar

Valilik, Merkez dışında Ayancık, Boyabat, Dikmen, Durağan, Erfelek, Gerze, Saraydüzü ve Türkeli ilçelerini listeler. Belediye, Ada ve Gelincik mahalle adlarını doğrular. Yer adının doğrulanması, şirket faaliyetinin veya içerik yayınının onayı yerine geçmez. Mahalle kayıtları aynı ilçe altında tutulur. Yeni mahalle dosyası açılmadan önce yetkili kurum kaynağı doğrulanır. [Sinop Valiliği · İdari durum](https://sinop.gov.tr/idaridurum) · [Sinop Belediyesi · Mahallelerimiz](https://www.sinop.bel.tr/mahallelerimiz/yonetim-semasi.html)

## İçerik ve yayın akışı

Yönetim panelinde İçerikler, Bölge rehberleri ve Piyasa raporları listelerindeki çalışma dosyası seçicisi kaynaklı taslakları açar. Yedi yazı konusu, Sinop Merkez çalışma dosyası ve piyasa raporu şablonu bu yolla kullanılabilir. Hazır yazar adı, yorum, işletme kapsamı veya fiyat verisi girilmedi. Yeni bir taslak ilk kez açıldığında yazar ve şirket onayı sağlanana kadar genelde görünmez.

Editoryal dosyada `summary`, `author`, `expertise`, personel içi `expertiseEvidence`, `sources` ve `sections` alanlarını doldurun. Kaynaklar `label` ve `href`, bölümler `key`, `heading` ve `body` taşır. İki farklı bölüm bulunmalıdır. Fotoğraf hazır lisanslı bir varlık anahtarı veya `url`, `alt`, `credit`, `source`, `license`, `width`, `height` içeren kayıt olabilir. Fotoğrafın bölgeyle ilgisini, lisansını ve adresini yayın öncesi inceleyin.

Bölge dosyalarında gerekli anahtarlar `overview`, `location`, `housing`, `transport`, `daily`, `amenities` ve `considerations` şeklindedir. Ayrıca doğrulanmış fotoğraf, uzman yorumu (`commentary`) ve `faq` gerekir. Her SSS kaydı `question` ve `answer` taşır. İlçe ve mahalle için ayrı etkin şirket faaliyet kaydı, mahalle için ayrıca yayımlanmış üst ilçe rehberi gerekir. Görünen portföy mevcut ilan yayını koşullarını kullanır.

Yönetici şirket inceleme referansını girip sürümü yayımlar. PostgreSQL sürüm tarihini ve role dayalı yetkiyi denetler. Metin, kapsam veya yapı değiştikten sonra inceleme ve yayın bilgisi sıfırlanır. Şirket faaliyet teyidi kaldırıldığında ilgili ilçe ve mahalleler genel içerik sorgusundan düşer. Genel RPC; özel kanıt, inceleme referansı ve personel kimlikleri gibi alanları dışarıda bırakır.

## Piyasa raporu

`market` alanında `basis`, `period`, `methodology` ve `limitations` bulunur. `basis` değerleri `asking` (ilan fiyatı), `transactions` (gerçekleşen satış fiyatı) ve `index` (endeks). İlk iki türde doğrulanmış `sampleSize` gerekir. Endeks kaynağı örneklem açıklamıyorsa bunu sınırlamalar bölümünde yazın. Endeks serisini gerçekleşen satış veya ilan fiyatıyla aynı ölçekte göstermeyin.

Kaynak destekliyorsa `median`, `average`, `pricePerM2` ve `breakdown` kullanılır. Kırılım satırları `type`, `count` ve isteğe bağlı `median` taşır. Eğilim serileri kronolojik sırayla `series` içine `period` ve `value` olarak girilir. Birim `TL`, `TL/m²` veya `Endeks` olmalıdır. Kullanılan alan ölçüsünü ve örneklem seçimi, tekrar temizliği, kapsama ve veri sınırlamalarını yöntem metninde açıklayın. TCMB’nin bölgesel endeksi, bir Sinop mahallesinin işlem veya ilan fiyatları olarak sunulamaz. [TCMB · Konut Fiyat Endeksi metaverisi](https://www.tcmb.gov.tr/wps/wcm/connect/b4628fa9-11a7-4426-aee6-dae67fc56200/KFE-Metaveri.pdf?MOD=AJPERES)

## Teknik SEO

`SITE_URL` tanımlandığında içerik türü ve resmî coğrafya slug’ları kanonik yolları belirler. Onaylı ayrıntılarda yazı yapılandırılmış verisi, tek H1, kaynaklar, yayımlanma ve güncelleme tarihleri, içindekiler ve ilgili bağlantılar bulunur. Onaysız makale, rapor ve mahalle ayrıntıları 404 döndürür. Küresel indeks ayarı şirketin yayın kararına bağlıdır ve bu aşamada değiştirilmedi. Genel ilçe rotaları kaynaklı gezi içeriğiyle birlikte sunulur.

Yayımlanan bölüm kimlikleri veritabanında da küçük harfle başlayan benzersiz anchor anahtarları olmalıdır. Geçersiz mevcut kayıtlar inceleme taslağına döner.

İçerik seçicisine konut kredisi, tarla ve imarlı arsa, taşınmaz riski, işletme finansı, kooperatif yönetimi ve satış süreci için altı inceleme taslağı eklendi. Yazar, uzman ve uygun kaynak onayı olmadan genel yayına geçilmez.

## İlçe gezi rehberleri

Bölge dizini dokuz ilçe için dahili rehber bağlantısı sunar. Resmî turizm kaynaklarına dayanan genel rehberler görüntülenebilir ve şirket tarafından incelenmiş editoryal kayıt yoksa arama dizinine alınmaz. Onaylı kayıt varsa mevcut editoryal içerik, kaynakları ve metadata’sı korunur. Mahalle rehberlerinin yayın koşulları değişmez. Yöresel yemekler, ilçeye özgü tescil belgesi olmadığında Sinop mutfağı önerisi olarak gösterilir.

Konut kira göstergesi, ilçenin en yeni altı kiralık konut kaydı içindeki aktif ve doğrulanmış ilanların aylık talep bedellerinin aritmetik ortalamasıdır. En az üç ilan gerekir. Bu sayı piyasanın tamamını veya gerçekleşen kiraları temsil etmez. Geliştirme taslakları ve rezerveler ortalamaya katılmaz. İlçedeki portföy kartları sayfanın sonunda yer alır.
