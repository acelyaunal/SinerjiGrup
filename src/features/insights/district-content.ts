export const districtProfiles = [
  ["merkez", "Boztepe Yarımadası", "Konut bakarken evden çarşıya, işe veya okula yürüyeceğiniz güzergâhı deneyin. Yokuş, giriş kotu ve park koşullarını yerinde karşılaştırın.", "TR-168345/cografi-konum"],
  ["gerze", "Karadeniz kıyısı", "Sahil ile ilçe merkezine yaya erişimi ayrı değerlendirin. Yıl boyu oturmayı planlıyorsanız ısınma ve bakım giderlerini de sorun.", "TR-74802/gerze"],
  ["ayancik", "Türkeli ile Erfelek arasında", "İlçe merkezi ve köydeki seçenekleri karşılaştırırken kış aylarında ulaşım ve düzenli kullandığınız hizmetlere erişim için ayrı bir plan yapın.", "TR-74782/ayancik"],
  ["turkeli", "Sinop’un batı kıyısı", "Ayancık veya Çatalzeytin yönünde düzenli yolculuk yapacaksanız konutu ziyaret ettiğiniz gün kendi ulaşım rotanızı deneyin.", "TR-74803/turkeli"],
  ["erfelek", "Merkez ile Ayancık arasında", "İlçe merkezi dışındaki bir taşınmazda yolun son bölümünü yerinde görün. Su, elektrik ve internet bağlantılarını mülk bazında sorun.", "TR-74786/erfelek"],
  ["boyabat", "İç kesimlerde karayolu bağlantıları", "Konut ziyaretinde iş ve okul güzergâhını deneyin. Arsa araştırıyorsanız alan ölçüsünü, ulaşımı ve kullanım koşullarını ayrı ayrı kaydedin.", "TR-74783/boyabat"],
  ["dikmen", "Gerze, Boyabat ve Durağan komşuluğu", "Köyde bir taşınmazı incelerken son yol bağlantısını ve bakım koşullarını görün. İlçe merkezine erişimi günlük ihtiyaçlarınıza göre değerlendirin.", "TR-74784/dikmen"],
  ["duragan", "Boyabat ile Samsun sınırı arasında", "Arsa ve tarla karşılaştırmasında kullanım amacınızı baştan belirleyin. Parsel sınırı, yol erişimi ve altyapı için ayrı teyit isteyin.", "TR-74785/duragan"],
  ["sarayduzu", "Sinop’un güney ucu", "Boyabat veya Durağan yönünde düzenli seyahat ediyorsanız ulaşım süresini kendi rotanızda ölçün. Kırsal mülkte bakım ve altyapı bütçesini de hesaplayın.", "TR-74804/sarayduzu"],
] as const;

export const districtOrder = ["merkez", "ayancik", "boyabat", "dikmen", "duragan", "erfelek", "gerze", "sarayduzu", "turkeli"] as const;

const sinopTravel = "https://goturkiye.com/tr/sinop/sinopta-yapmadan-donme";
const highlands = "https://sinop.ktb.gov.tr/TR-74908/yayla--turizmi.html";
const popularPlaces = "https://sinop.ktb.gov.tr/TR-398992/en-cok-ziyaret-edilen-yerler.html";

export type DistrictSlug = typeof districtOrder[number];
type Place = { name: string; description: string; source: string };

export const districtPlaces: Record<DistrictSlug, readonly Place[]> = {
  merkez: [
    { name: "Hamsilos Tabiat Parkı", description: "Kıyı ve ormanı aynı gezide görmek isteyenler için. Akliman’ı da gezi planınıza ekleyebilirsiniz.", source: sinopTravel },
    { name: "Tarihi Sinop Cezaevi", description: "Şehir merkezinde tarih odaklı bir durak. Ziyaret öncesi güncel giriş saatlerini kontrol edin.", source: "https://goturkiye.com/tr/cruising/sinop-limani" },
  ],
  ayancik: [
    { name: "Akgöl Yaylası", description: "İlçenin iç kesimlerinde, ormanla çevrili göl ve yayla. Yol durumunu önceden teyit edin.", source: highlands },
    { name: "İnaltı Mağarası", description: "İnaltı Köyü sınırlarındaki damlataş mağarası. Açık ziyaret alanını ve erişim koşullarını önceden kontrol edin.", source: "https://sinop.ktb.gov.tr/TR-74909/magara-turizmi.html" },
  ],
  boyabat: [
    { name: "Boyabat Kalesi", description: "İlçe merkezini yukarıdan görmek ve tarihle başlayan bir gezi yapmak için.", source: popularPlaces },
    { name: "Salar Köyü Kaya Mezarları", description: "İlçe merkezi dışında bir tarih durağı. Köye ulaşımı gün ışığına göre planlayın.", source: sinopTravel },
  ],
  dikmen: [
    { name: "Dikmen’in kırsal yolları", description: "Vadi çevresindeki köyleri gezerken güzergâh ve yol durumunu önceden teyit edin.", source: "https://sinop.ktb.gov.tr/TR-74784/dikmen.html" },
  ],
  duragan: [
    { name: "Terelek Kaya Mezarları", description: "Durağan’ın tarih rotasına eklenebilecek kaya mezarları. Yerinde güvenli ziyaret koşullarını önceden teyit edin.", source: sinopTravel },
    { name: "Buzluk Yaylası", description: "İlçenin kuzeyinde bir doğa durağı. Yayla yolunu ve açık ziyaret alanlarını önceden kontrol edin.", source: highlands },
  ],
  erfelek: [
    { name: "Tatlıca Şelaleleri Tabiat Parkı", description: "Birbirini izleyen şelaleleri görmek için yürüyüşe zaman ayırın. Parkurun açık bölümlerini girişte öğrenin.", source: "https://goturkiye.com/tr/waterfalls/selaleler-karadeniz-bolgesi" },
  ],
  gerze: [
    { name: "Gerze Limanı", description: "İlçe merkezindeki kıyı yürüyüşüne balıkçı teknelerinin bulunduğu limandan başlayabilirsiniz.", source: "https://sinop.ktb.gov.tr/TR-74802/gerze.html" },
    { name: "Çeçe Sultan Türbesi", description: "Yenikent çevresinde Selçuklu dönemine tarihlenen bir ziyaret noktası.", source: "https://sinop.ktb.gov.tr/TR-74906/turbeler.html" },
  ],
  sarayduzu: [
    { name: "Ambarkaya Mezarları", description: "GoTürkiye’nin Sinop kültür rotasında önerdiği tarih durağı. Son yol bağlantısını ziyaret öncesi yerelden teyit edin.", source: sinopTravel },
    { name: "Ahmet Baba Türbesi", description: "İl Kültür ve Turizm Müdürlüğünün yöredeki geleneksel ziyaret yerleri arasında saydığı bir durak.", source: "https://sinop.ktb.gov.tr/TR-74851/adak-yerleri-ve-yatirlar.html" },
  ],
  turkeli: [
    { name: "Kurugöl Yaylası", description: "İlçenin kuzeybatısında Karadeniz’e bakan bir yayla. Açık havada manzara molası planlayabilirsiniz.", source: highlands },
    { name: "Çatak Kanyonu ve şelaleleri", description: "Doğa gezisine eklenebilecek bir rota. Parkur ve erişim koşullarını yola çıkmadan önce doğrulayın.", source: sinopTravel },
  ],
};
