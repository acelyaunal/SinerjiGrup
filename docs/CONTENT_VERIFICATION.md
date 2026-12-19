# İçerik doğrulama

| Referans | Durum |
| --- | --- |
| [Instagram](https://www.instagram.com/sinerjigrupsinop/) | Kullanıcı sağladı. İçerik bu aşamada doğrulanamadı. |
| [LinkedIn](https://www.linkedin.com/in/numan-og%C3%BCn-%C3%B6zt%C3%BCrk-56666a66/) | Kullanıcı sağladı. İçerik bu aşamada doğrulanamadı. |
| [Sahibinden](https://sinopsinerjigroup.sahibinden.com/hakkimizda) | Kullanıcı sağladı. İçerik bu aşamada doğrulanamadı. |

Her yayın kaydında iddia, kaynak, doğrulama tarihi, onaylayan kişi ve kullanım hakkı kaydedilir. Şirketin yasal adı, iletişim bilgileri, hizmet kapsamı, ekip, yetki belgeleri, yorum izinleri, ilan verileri ve görsel hakları yayın öncesi teyit edilir.

Demo içerikler taslak veya önizleme ortamında görünür biçimde etiketlenir. Gerçek ilan, lisans, müşteri yorumu ve ekip bilgisi ancak doğrulama tamamlandığında yayınlanır. İlan platformlarından veri aktarımı açık izin ve yetkili kanal gerektirir.

## Ana sayfa kaynakları ve yayın durumu

| İçerik | Kaynak ve durum |
| --- | --- |
| İnceburun drone fotoğrafı | [Erturkercin, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sinop_%C4%B0nceburun_drone.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Yerel WebP, boyutlandırma ve duyarlı kadraj aynı lisansla sunulur. |
| Sinop Merkez fotoğrafı | [Ertly, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sinop-Overview_from_the_peninsula.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Yerel WebP, boyutlandırma ve duyarlı kadraj aynı lisansla sunulur. |
| Şirketin kuruluş hikâyesi | [Numan Ogün Öztürk’ün 2024 duyurusu](https://tr.linkedin.com/posts/numan-og%C3%BCn-%C3%B6zt%C3%BCrk-56666a66_sevgili-dostlar%C4%B1m%C4%B1z-g%C3%B6kt%C3%BCrk-dan%C4%B1%C5%9Fmanl%C4%B1k-activity-7201759810168565760-eHWV) tarihsel bağlamıyla kullanıldı. Güncel rol, ekip, deneyim ve yetkiler şirket onayı bekliyor. |
| Bölge rehberleri | [İl Kültür ve Turizm Müdürlüğü](https://sinop.ktb.gov.tr/TR-168345/cografi-konum.html) ve [Sinop Belediyesi](https://www.sinop.bel.tr/mahallelerimiz/yonetim-semasi.html). İlgili kaynaklar rehber sayfalarında yer alır. |
| İletişim | Kullanıcının verdiği Instagram adresine bağlantı sunulur. Kullanıcının ilettiği ana ve alternatif telefon, paylaşım talebiyle siteye eklendi. Şirket e-postası ve ofis telefonu kartvizitten alındı. Adres ve talep alıcısının teyidi bekleniyor. |
| Marka ve hukuki içerik | Mevcut tipografik sözcük işareti kullanılır. Resmî logo, ticari bilgiler ve hukuk metinleri şirket onayı bekliyor. Site bilgileri sayfası çalışan taslak iş akışını ve fotoğraf lisanslarını açıklar. |
| Portföy | Yayımlanabilir kayıt ulaşmadı. Geliştirme notu yalnızca geliştirme modunda görünür. |

## Kurumsal ve hizmet sayfaları

- Güncel ticari unvan, şirket kaydı, ofis adresi, çalışma saatleri, WhatsApp ve mesleki belgeler için şirket onayı bekleniyor. Doğrulanmış değerler kaynak ve onay tarihiyle `src/config/company.ts` içine girilir. Yol tarifi yalnızca onaylı ofis adresi varsa çıkar.
- Kuruluş sayfaları 2024 duyurusunu tarihsel kayıt olarak kullanır. Güncel görev ve yetki iddiaları için ayrı teyit gerekir.
- Yedi hizmet taslağı `src/features/corporate/services.ts` içinde tutulur. Şirket kapsamı ve uzmanlığı onaylamadan `approval` eklenmez. Yayına alınacak metinde taslak ifadeleri gözden geçir, onay tarihi ve kaynağını kaydet ve ilgili yetki kaydını doğrula. Tarihsel duyuruda geçen sigorta faaliyeti mevcut yetki teyidi sayılmaz.
- İletişim, danışmanlık ve portföy formları tarayıcıda paylaşılabilir mesaj taslağı hazırlar. Alıcı ve kayıt süreci onaylandığında gerçek başvuru entegrasyonu ayrı olarak eklenir.

## Portföy geliştirme verileri

- Demo başlıkları, fiyatlar ve özellikler gerçek ilan olarak sunulmaz. Konut konsepti yapay zekâ ile üretilmiştir. Lisanslı Sinop manzaraları ilanı belgeleyen fotoğraf olarak kullanılmaz. Görsel açıklamalarında kaynak veya konsept niteliği belirtilir.
- Yayımlanacak kayıtta fotoğraf ve video haklarını, görünür konum sınırını, özellikleri, danışmanın iş iletişimini ve yayın durumunu doğrula. Fotoğraf ve dosya metadata’sındaki hassas konum verilerini de kaldır.
- PDF için kullanılan Türkçe fontlar Google Fonts deposundan alınan Manrope ve Cormorant Garamond SIL OFL dağıtımlarının alt kümeleridir. Lisanslar `src/styles/fonts` dizinindedir.

## Şirket araştırması çalışma dosyası

Güncel durum ve yayın önkoşulları [ilgili çalışma belgesinde](COMPANY_RESEARCH.md) eklenmiştir.

Onaylı telefon yayımlandığında üst iletişim şeridi, İletişim sayfası ve altbilgi aynı genel iletişim kaydını kullanır. Örnek tasarımda görünen EVA numarası ile tarihsel duyurulardaki, güncelliği teyit edilmemiş numaralar bu kayda aktarılmaz.

Ana sayfa kapağı için kullanıcı tarafından verilen İnceburun AVIF dosyası kullanılır. Görsel için harici lisans bilgisi sağlanmadı. Önceki Wikimedia fotoğrafının atfı yeni dosyaya uygulanmaz.

Ana sayfadaki bölge bölümünde kullanıcı tarafından sağlanan şelale fotoğrafı dekoratif arka plan olarak kullanılır. Fotoğrafın kesin konumu veya harici lisansı için bilgi sağlanmadı. İlçe adları [Sinop Valiliği ilçe listesinden](https://sinop.gov.tr/) doğrulandı.

Ana sayfa kapağında geniş ekrana özel yüksek çözünürlüklü İnceburun fotoğrafı Wikimedia Commons’tan gelen mevcut Erturkercin dosyasıdır. Fotoğrafın kaynağı ve CC BY-SA 4.0 lisansı görünür başlıkta yer alır. Dar ekranda kullanıcı tarafından iletilen fotoğraf kullanılır.

Kullanıcının ilettiği kartvizitten şirket e-postası ve ofis telefonu eklendi. Önceden onaylanan alternatif telefon korunur. Kadro ekranına dayanarak beş kişinin yalnızca adları ve görevleri gösterilir.

Kefevi 1+1 daire (1352829950) için kaynak çelişkileri ve yayın teyitleri [ilan çalışma notunda](ILAN_1352829950.md) kayıtlıdır.

Yerel portföye ekran görüntülerinden 16 ayrı kayıt aktarıldı. Üçü ayrıntı ekranlarına, 13’ü liste satırlarına dayanıyor. Bu 13 kayıttan Gelincik’te deniz kıyısındaki kiralık 2+1 daireye sonradan kullanıcı tarafından sağlanan 9 galeri görseli eklendi. Görsellerdeki kaynak ilan numarası 1357372400 olarak kaydedildi. Deniz manzaralı yeni 1+1 daireye de kullanıcı tarafından sağlanan 13 galeri görseli eklendi. Görsellerdeki kaynak ilan numarası 1342916533 olarak kaydedildi. Liste kayıtlarında görünmeyen ilan referansları, ayrıntılar veya kira dönemi girilmedi. Portföy sayacında 17 ilan görünüyor. Eksik satırın kimliği ve liste kayıtlarının özgün görselleri ve ayrıntı ekranları bekleniyor. Yerel galeri yalnızca seçilmiş WebP dosyalarını sunar. Tapu ve yetki belgeleri galeriye alınmadı.

Kurucu profili, kullanıcının ilettiği LinkedIn PDF çıktısı, ekran görüntüleri ve portreye dayanır. Deneyim bölümündeki Yapı Kredi tarihleri kullanıldı. Kuruluş için özet ve deneyim bölümleri farklı yıllar belirttiğinden kuruluş yılı özgeçmişe eklenmedi. Çakışan TYAB ikinci dönem tarihleri ve ayrı sigorta faaliyeti resmi teyit bekler. İletişimde marka kartvizitindeki kurumsal e-posta ve mevcut iş telefonu kullanılır. LinkedIn’deki ayrı e-posta, doğum günü ve eski yetki belgesiyle farklılık gösteren ofis adresi kurumsal profile eklenmedi.

Bölgeler dizini dokuz ilçenin konumunu Sinop İl Kültür ve Turizm Müdürlüğünün sayfalarına dayandırır. Kartlar genel gayrimenkul araştırma adımları sunar. Şirketçe onaylanan bölge dosyaları mevcut yayın akışından listelenir. Hizmetler dizinindeki görüşme konuları, kullanıcı tarafından iletilen şirket kartviziti ve mevcut site metinlerinden derlenmiştir. Yetki gerektiren hizmet açıklamalarında mevcut yayın onayı uygulanır.

Ana sayfa iletişim çağrısındaki mimari arka plan detayı, kullanıcının verdiği Sinerji Group altbilgi görselinden alındı. Dekoratif görsel olarak kullanılır.

Daha önce kullanılan yüksek çözünürlüklü kurucu portresi kullanıcı tarafından sağlandı. AI işleme uyarısının bulunduğu tasarım paketi incelendikten sonra bu dosya portre bileşenlerinden çıkarıldı.

Bölge dizininde Sinop Merkez, Ayancık, Boyabat, Durağan, Erfelek ve Gerze için Wikimedia Commons fotoğrafları kullanılır. Dikmen, Saraydüzü ve Türkeli için sırasıyla Görümcek, Uluköy ve Gündoğdu fotoğrafları kullanılır. Eser sahibi, kaynak dosya, lisans sürümü ve kadraj uyarlaması `/bolgeler` sayfasındaki görsel kaynaklarında kayıtlıdır. Kartlar ilgili ilçe rehberine bağlanır. İlçe rehberlerinde bazı gezi duraklarına ve yemeklere kaynak ve lisans bağlantılı fotoğraflar eşlik eder. Torik lakerda fotoğrafı bir sunum örneği olarak kullanılır.

Ekip üyesinin yayımlanmış biyografisi yoksa profil, kayıtlı ad ve unvanla kısa bir tanıtım ve genel görüşme hazırlığı metni gösterir. Onaylı biyografi geldiğinde bu başlangıç metni otomatik olarak yerini biyografiye bırakır. Portre eksikse baş harfler kullanılır. Eğitim, kariyer, uzmanlık ve yeterlilik alanları yalnızca ilgili profil verileri sağlandığında açılır.

Tasarım paketinde yüksek çözünürlüklü kurucu portresi AI işleme ve kimlik kontrolü uyarısıyla işaretlenmiştir. Kamuya açık kurucu bileşenleri artık mevcut orijinal portreyi (`public/media/team/numan-ogun-ozturk.webp`) kullanır. Referansların örnek sertifikaları, ilan sayıları ve ekip portreleri içerik kaynağı olarak kullanılmaz.

Ortak üst ve alt menüde kullanıcı tarafından iletilen Sinop Sinerji logosu kullanılır. Şeffaf PNG’nin çevresindeki boşluk kırpılır ve görsel şeffaf WebP olarak sunulur. Söz işareti ve şirket alt satırı dosyadaki biçimiyle gösterilir.

Yayımlanmamış hizmet içeriklerine geliştirme ortamında ilgili `/hizmetler/[slug]` adresinden ulaşılır. Hizmetler dizini yalnızca yayın onayı olan hizmetleri listeler.

İlçe gezi durakları Sinop İl Kültür ve Turizm Müdürlüğü ve GoTürkiye kaynaklarıyla, yöresel ürünler Müdürlüğün Halk Mutfağı sayfası ve TÜRKPATENT’in Sinop kayıtlarıyla eşleştirildi. Bu rehberler şirketin dokuz ilçenin tamamında hizmet verdiğini beyan etmez.

Sinop Merkez ve sekiz ilçe rehberindeki Tarihçe bölümleri Sinop Valiliği, Kültür ve Turizm Bakanlığı, Ayancık İlçe Millî Eğitim Müdürlüğü ve TR Dizin kaynaklarına dayanır. Her bölüm doğrudan kendi kaynaklarına bağlantı verir. Yer adlarına ilişkin sözlü anlatılar ve farklı görüşler, idari tarihlerden ayrı ifade edilir.

Gizlilik bildirimi, kişisel veri aydınlatması, çerez ve tarayıcı depolama politikası ile veri ve izin başvuruları sayfaları footer’dan erişilebilir. Genel metinler şirket ve hukuk incelemesi etiketi ve noindex ile gösterilir. Etkin CRM formunun onaylı sürümü aydınlatma sayfasında önceliklidir. Nihai onaydan önce veri sorumlusunun resmî bilgileri, teyit edilmiş başvuru kanalı, işleme şartları, alıcılar, yurt dışı aktarım durumu, saklama süreleri ve üretimdeki çerez envanteri doğrulanmalıdır.

### Dokuz ilçe araştırma paketi

- İlçe tanıtımı, gezi durakları, yaşam ve gayrimenkul kontrolü paket verisinden seçildi. Tarihçede mevcut kaynaklı anlatımlar korundu. Durağan ve Erfelek’in ilçe yılları ile Durak Han’ın kesin yapım yılı paket ve resmî anlatımlarda farklı geçtiği için yeni kesin tarih eklenmedi. Gürfındık–Bozarmut, İl Kültür ve Turizm Müdürlüğünün Gerze üzerinden tanıttığı rota olarak işlendi.
- Boyabat sırık kebabı Boyabat’a özgü tescilli lezzet olarak gösterilir. Diğer yemeklerin kapsama ilişkin bilgisi Sinop Valiliğinin mutfak rehberine dayanır. Kıyı mutfağına ilişkin öneriler ayrıca etiketlenir.
- Yeni portföy bölümüne yalnızca doğrulanmış ve yayımlanmış ilanlar girer. Araştırma içeriği mevcut indeksleme politikasını değiştirmez. Şirket onaylı ilçe dosyalarının yayın akışı korunur.
- Commons betiği sistem sertifika deposuyla çalıştı. Dokuz dosya indirildi, bir dosya lisans filtresinde atlandı ve dokuz istek HTTP 429 aldı. İlçenin kendisini gösteren ve metaverisi incelenen üç yeni dosya WebP olarak kullanıldı. Bunlar [Ayancık İskelesi](https://commons.wikimedia.org/wiki/File:Sinop-Ayancik-Iskele.jpg) (EmrahYagiz), [Akgöl Tabiat Parkı](https://commons.wikimedia.org/wiki/File:Akg%C3%B6l_Tabiat_Park%C4%B1.jpg) (Egalmak) ve [Boyabat Kalesi](https://commons.wikimedia.org/wiki/File:Boyabat_Kalesi_9039.jpg) (Dosseman). Üç dosya da CC BY-SA 4.0. Boyut ve kadraj değişiklikleri sayfada belirtilir. İndirilen diğer dosyalar yayın varlığına dönüştürülmedi.
- Mevcut Durağan fotoğrafı için hatalı CC etiketi [Commons kaydındaki Free Art License](https://commons.wikimedia.org/wiki/File:Dura%C4%9Fan.jpg) ile düzeltildi. Fotoğrafı bulunmayan gezi duraklarında yer imi simgesi kullanılır.

### Ana sayfa hizmet görselleri

“Görüşme konuları” kartlarındaki kıyı evi, bütçe çalışması, madeni paralar ve toplantı odası görselleri yapay zekâyla üretildi. `public/media/hizmetler/` altındaki WebP dosyaları temsilidir. Gerçek bir ilanı, şirket ofisini, konumu veya yatırım getirisi taahhüdünü göstermez.

### 1355271374 numaralı arsanın yerel galerisi

19 Aralık 2026 tarihinde iletilen üç TKGM ekranı karşılaştırıldı. Yakın ve geniş uydu görünümlerinin mevcut kopyaları korundu, öznitelik ekranı üçüncü görsel olarak eklendi. Kesin konum içeren bu kayıtlar yalnızca yerel taslakta gösterilir.

[1355271374 numaralı kaynak ilan](https://www.sahibinden.com/ilan/emlak-arsa-satilik-bizim-grup-tan-firsat-arsa-insaat-yapimina-uygun-1355271374/detay) doğrudan açılamadı. Yerel taslak, ilan çalışma notları, SQL hazırlık dosyası ve kullanıcının üç TKGM ekranıyla karşılaştırıldı. 440 m² ve 28.409 TL/m² kaynak ilana, 440,09 m² TKGM ekranına aittir. Kaynak açıklamanın tam metni, kat sayısı, imar koşulları, kredi, manzara ve danışman hesabı eşleştirmesi teyit bekliyor. SQL hazırlık dosyası yeni taslaklar içindir, mevcut kayıtları değiştirmez.

### 1354903680 numaralı satılık 1+1 daire

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-konut-satilik-acil-satilik-1-plus1-makul-fiyat-1354903680/detay) ve kullanıcının gönderdiği dokuz görseldeki ilan numarası eşleşiyor. Açık mutfaklı salon fotoğrafı mevcut `merkez-satilik-1-1` kapak görseliyle eşleşti. 3.190.000 TL ve 18 Aralık 2026 eski liste kaydından korundu. Açıklama fotoğraflara dayanıyor. Fotoğraflarda görülen donanımın satışa dahil olduğu doğrulanmadı. Filigranlı görseller yalnızca yerel taslaktadır. Kaynak sayfa açılamadı. Yayın öncesinde güncel fiyat, tarih, mahalle, alan, kat, bina yaşı, ısıtma, danışman, ilan açıklaması, diğer özellikler ve kullanım izinleri teyit edilmeli.

### 1351860811 numaralı deniz manzaralı satılık daire

[Kaynak ilan](https://www.sahibinden.com/ilan/emlak-konut-satilik-bu-haftaya-ozel-fiyat-deniz-manzarali-satilik-daire-1351860811/detay) açılamadı. Kullanıcının 13 ekran görüntüsündeki ilan numarası bağlantıyla, bina cephesi mevcut kapakla eşleşti. Filigranlı görseller yerel taslaktadır. Açıklama ve özellikler görsellere dayanır. Mevcut liste kaydındaki 17 Aralık 2026 tarihi ve 5.850.000 TL tutarı korundu. Bağlantıdaki haftalık fiyat ifadesi nedeniyle güncel bedel ayrıca teyit edilmeli. Mahalle, alan, oda sayısı, kat, bina yaşı, ısıtma, eşya durumu, danışman, tam açıklama ve yayın hakları doğrulanmadı.

### 1357065068 numaralı eşyalı kiralık 1+1 daire

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-konut-kiralik-sinerji-grouptan-sifir-1-plus1-esyali-kiralik-1357065068/detay) ile sekiz ekran görüntüsündeki numara eşleşiyor. Salon görseli 16 Aralık 2026 tarihli 20.000 TL tutarındaki eşyalı daire kaydının kapağıyla aynı. Filigranlı görseller yerel taslakta tutuldu. Açıklama fotoğraflara dayanıyor. Kaynak sayfa açılamadığı için güncel kira, depozito, aidat, mahalle, alan, kat, bina yaşı, ısıtma türü, eşya listesi, danışman, ilan metni ve yayın izinleri teyit bekliyor.

### 1342889851 numaralı Öz Apart ilanı

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-konut-kiralik-oz-apart-kiralik-ultra-lux-daireler-ve-odalar-1342889851/detay) ve gönderilen 23 ekran görüntüsü mevcut Öz Apart kaydıyla eşleştirildi. Ön cephe görseli önceki kapakla aynı. Kaynak sayfa açılamadı. 16 Aralık 2026 ve 8.999 TL liste kaydından korundu. Tutarın oda, kişi veya daire başına mı olduğu, kira süresi, güncel bedel, birimlere göre donanım, konum, teknik bilgiler ve danışman teyit bekliyor. Spor sahası ve deniz görüntüsü tüm odaların manzarası veya tesis olanağı olarak yorumlanmadı. Filigranlı görseller yerel taslakta. Yayın öncesinde kullanım hakları ve özellikle kişi görünen oda-genis ile koridor kareleri kontrol edilmeli.

### 1356642029 numaralı Seyit Bilal kiralık 2+1 daire

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-konut-kiralik-sinerji-grup-2-plus1-seyit-bilal-mevkisinde-kiralik-daire-1356642029/detay) ile 15 ekran görüntüsündeki numara eşleşiyor. Cam balkon fotoğrafı önceki kapakla aynı. 14 Aralık 2026 tarihi ile 35.000 TL kira bedeli liste kaydından korundu. Açıklama ve özellikler fotoğraflara dayanıyor. Seyit Bilal mevki adı olarak kullanıldı. Kaynak sayfa açılamadı. Güncel kira, depozito, aidat, mahalle, alan, kat, bina yaşı, ısıtma türü, eşya durumu, danışman ve tam açıklama teyit bekliyor. Filigranlı görseller yerel taslakta. Yayın öncesinde görsel hakları ve banyodaki kişi yansıması kontrol edilmeli.

### 1353854991 numaralı Sinop Merkez satılık 2+1 daire

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-konut-satilik-acil-satilik-2-plus1-oz-den-1353854991/detay) ile ekran görüntülerinin numarası ve eski kapakla salon karesi eşleşiyor. 14 görüntüden tekrarlanan salon karesi bir kez kullanıldı. Yerel taslakta 13 fotoğraf var. Açıklama ve özellikler fotoğraflara dayanıyor. Kaynak sayfa açılamadı. 12 Aralık 2026 tarihi ve 3.500.000 TL bedel önceki liste kaydından korundu. Bağlantı ve liste satılık, salon afişleri hem kiralık hem satılık gösteriyor. Yayın öncesi işlem türü, güncel fiyat, mahalle, alan, kat, danışman, görsel kullanım hakları ve afişlerdeki telefon numaraları kontrol edilmeli.

### 1349440287 numaralı Sinop Merkez kiralık 1+1 daire

[İlan bağlantısındaki numara](https://www.sahibinden.com/ilan/emlak-konut-kiralik-sinerji-grouptan-1-plus1-lux-sifir-kiralik-daire-1349440287/detay) 10 ekran görüntüsüyle, önceki kapak da mutfak fotoğrafıyla eşleşiyor. Kaynak sayfa açılamadı. 11 Aralık 2026 tarihi ve 20.000 TL kira bedeli önceki liste kaydından korundu. Açıklama ve özellikler fotoğraflara dayanıyor. Mobilya ve beyaz eşyaların kiraya dahil olduğu doğrulanmadı. Mutfak fotoğraflarında buzdolabı ve ocağın konumları değişiyor. Yayından önce fotoğrafların aynı daireye ait olduğu, güncel kira, eşya durumu, depozito, aidat, mahalle, alan, kat, bina yaşı ve filigranlı görsellerin kullanım hakları teyit edilmeli.

### 1349624337 numaralı deniz manzaralı satılık daire

[İlan bağlantısındaki numara](https://www.sahibinden.com/ilan/emlak-konut-satilik-sinerji-grouptan-satilik-sifir-deniz-manzarali-1349624337/detay) 14 ekran görüntüsüyle eşleşiyor. Salon ve açık mutfak fotoğrafı önceki kapakla aynı. Kaynak sayfa açılamadığı için 11 Aralık 2026 tarihi ve 5.300.000 TL satış fiyatı önceki listeden korundu. Deniz manzarası oda fotoğraflarında görülüyor. Salon ve mutfak sokağa bakıyor. Güncel fiyat, mahalle, oda sayısı, net ve brüt alan, kat, bina yaşı, ısıtma ve filigranlı fotoğrafların kullanım hakları yayın öncesi teyit bekliyor.

### 1344129271 numaralı Sinop Merkez eşyalı kiralık 2+1 daire

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-konut-kiralik-sinerji-grouptan-2-plus1-esyali-tam-merkez-de-kiralik-daire-1344129271/detay) ile 17 ekran görüntüsündeki numara eşleşiyor. Oturma odası fotoğrafı önceki kapakla aynı. Eşyalı ve 2+1 bilgileri bağlantı başlığıyla uyumlu. Kaynak sayfa açılamadığı için 11 Aralık 2026 tarihi ve 30.000 TL kira bedeli önceki listeden korundu. Fotoğraflardan banyo ve balkon sayısı çıkarılmadı. Güncel kira, depozito, aidat, mahalle, alan, kat ve kiraya dahil eşya listesi teyit bekliyor. Yayın öncesinde filigranlı görsellerin kullanım hakları ve aynalardaki kişi yansımaları kontrol edilmeli.

### 1354015789 numaralı Gelincik kiralık 2+1 daire

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-konut-kiralik-sinerji-grup-gelincik-mah-2-plus1-kiralik-daire-1354015789/detay) ve 11 ekran görüntüsündeki numara eşleşiyor. Spor sahası ve deniz manzarası önceki kapakla aynı. 1357372400 numaralı eşyalı Gelincik ilanı ayrı bir kayıt. Kaynak sayfa açılamadı. 13 Aralık 2026 tarihi ile 20.000 TL kira bedeli önceki listeden korundu. Güncel kira, aidat, depozito, eşya durumu, metrekare, kat ve filigranlı fotoğrafların kullanım hakları teyit bekliyor.

### 1347647890 numaralı Uzungürgen satılık arsa

[İlan bağlantısı](https://www.sahibinden.com/ilan/emlak-arsa-satilik-uzungurgen-koyunde-6.200m2-satilik-arsa-1347647890/detay) ile parsel görselindeki ilan numarası eşleşiyor. Görsel önceki kapakla aynı parseli gösteriyor. Bağlantı başlığındaki 6.200 m² bilgisi önceki listeyle uyumlu. Kaynak sayfa açılamadığı için 8 Aralık 2026 tarihi ve 22.000.000 TL fiyatı önceki listeden korundu. 110 ada, 19 parsel bilgisi yalnızca ekran görüntüsünden okundu. Tapu, imar durumu, alan, güncel fiyat ve görsel kullanım hakları yayın öncesi teyit bekliyor.

### Sekme simgesi

`src/app/icon.svg` kullanıcı tarafından sağlanan Sinop Sinerji logosundaki turkuaz yıldırımın küçük ekranlar için sadeleştirilmiş uyarlamasıdır.

### Konut ziyareti kontrol listeleri ve SEO

[Sinop Belediyesi mahalle dizini](https://www.sinop.bel.tr/mahallelerimiz/) Gelincik ve Kefevi adlarını doğruluyor. Gelincik’te [Fatih İlkokulu](https://sinopfatihilkokulu.meb.k12.tr/tema/iletisim.php), Kefevi’de [Sinop Müze Müdürlüğü](https://kvmgm.ktb.gov.tr/TR-44138/sinop-muze-mudurlugu.html) ve [belediye ek hizmet birimi](https://www.sinop.bel.tr/iletisim/?id=2) adresleri yürüyüş rotası örnekleridir. Bunlar okul kayıt bölgesi, mesafe, hizmet alanı veya portföy beyanı içermez. Bilgi Merkezi kontrol listeleri, şirket onayı bekleyen bölge dosyalarından ayrıdır.

Bölge ve mahalle paylaşımlarında yukarıda kaynaklandırılan Sinop Merkez fotoğrafı, hizmetler ve iletişim için ilgili temsili görseller kullanılır. 16 yerel ilanın fiyat, yetki, fotoğraf hakkı ve yayın kontrolleri devam ediyor. Başlık ve açıklama düzenlemesi bu durumları değiştirmez.

### GitHub portföy arşivi

Kullanıcının talebiyle özel depoya 16 kayıt için 167 WebP galeri görseli, 13 eski kapak ve 2 kaynak PNG eklendi. Kaynak dosyalar ve eski kapaklar sitede ayrıca gösterilmez. Bu aktarım ilan doğrulaması, görsel kullanım hakkı veya indeksleme onayı sağlamaz.
