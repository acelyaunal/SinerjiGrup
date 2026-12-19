import type { districtOrder } from "./district-content";

type History = {
  paragraphs: readonly string[];
  sources: readonly { label: string; href: string }[];
};

export const districtHistory = {
  merkez: {
    paragraphs: [
      "Sinop çevresindeki yerleşim izleri antik liman kentinden daha eskiye uzanır. Demirciköy’deki Kocagözhöyük’te Erken Tunç Çağı buluntuları tespit edilmiştir. Sinop Müzesi’ndeki sikkeler ve yazıtlar ise antik Sinope’nin tarihini anlamaya yardımcı olur.",
      "Sinop, 1214’te Anadolu Selçuklularının yönetimine geçti. I. İzzeddin Keykâvus döneminde yaptırılan iç kale, limanı koruyan savunma düzeninin bir parçasıydı. İç kale daha sonra tersane ve cezaevi olarak da kullanıldı.",
    ],
    sources: [
      { label: "Sinop İl Kültür ve Turizm Müdürlüğü — Sinop’un tarihi", href: "https://sinop.ktb.gov.tr/TR-399003/sinop39un-tarihi.html" },
      { label: "Kültür ve Turizm Bakanlığı — Sinop Müzesi", href: "https://kvmgm.ktb.gov.tr/TR-44138/sinop-muze-mudurlugu.html" },
    ],
  },
  ayancik: {
    paragraphs: [
      "Yörenin yönetim merkezi 19. yüzyılda Ayancık’a taşındı. 1929’da kereste fabrikasının işletmeye açılmasıyla orman varlığı, ilçenin sanayi tarihini de şekillendirmeye başladı.",
      "1930’da kurulan dar hatlı demiryolu, ormanlardan çıkarılan tomrukları fabrikaya taşıyordu. Ayancık–Zingal hattı, ilçenin orman köyleri ile kıyıdaki üretim merkezi arasındaki ilişkiyi anlamak için önemli bir örnektir.",
    ],
    sources: [
      { label: "Ayancık İlçe Millî Eğitim Müdürlüğü — Tarihçe", href: "https://ayancik.meb.gov.tr/www/tarihce/icerik/46" },
      { label: "TR Dizin — Ayancık’ta demiryolu ulaşımı araştırması", href: "https://search.trdizin.gov.tr/en/yayin/detay/416259/1930-1960-yillari-arasi-demiryolu-ulasiminin-ayancik-yoresinde-sosyo-ekonomik-hayat-uzerine-etkileri" },
    ],
  },
  boyabat: {
    paragraphs: [
      "Boyabat, 1461’de Osmanlı yönetimine geçti. 1868’de kaza statüsü kazanan yerleşim, Cumhuriyet döneminde Sinop’a bağlı bir ilçe olarak idari yapısını sürdürdü.",
      "Akmescit Camii ve Bekir Paşa’nın yaptırdığı su yolu, Boyabat’ın Osmanlı döneminden kalan mirasının iki örneğidir. Biri ibadet hayatına, diğeri yerleşimin su ihtiyacının nasıl karşılandığına ışık tutar.",
    ],
    sources: [{ label: "Sinop Valiliği — Boyabat", href: "https://www.sinop.gov.tr/boyabat" }],
  },
  dikmen: {
    paragraphs: [
      "Sinop Valiliğinin aktardığı yerel anlatıya göre çevre köylerden gelenler cuma günleri Yeni Cuma Camii çevresinde buluşurdu. Bu anlatı, bugünkü ilçe merkezinin nasıl geliştiğine ilişkin sözlü tarih kaynaklarından biridir.",
      "Dikmen, Kırçal, Çorak ve Dumanlı köylerinin bir araya getirilmesiyle 1990’da ilçe statüsü kazandı. İlçe teşkilatı 1991’de faaliyete geçti.",
    ],
    sources: [{ label: "Sinop Valiliği — Dikmen", href: "https://www.sinop.gov.tr/dikmen" }],
  },
  duragan: {
    paragraphs: [
      "Durağan’ın tarihini anlamak için ilçe merkezindeki Selçuklu kervansarayına bakmak gerekir. 13. yüzyıldan kalan Durak Han, iç kesimlerle Karadeniz arasındaki ticaret yolunda yolcuların konakladığı duraklardan biriydi.",
      "Sinop Valiliği, ilçenin adını bu tarihi yapıyla ilişkilendirir. Han, Gökırmak vadisindeki yerleşimin eski ulaşım ve ticaret yollarıyla bağını gösterir.",
    ],
    sources: [{ label: "Sinop Valiliği — Durağan", href: "https://www.sinop.gov.tr/duragan" }],
  },
  erfelek: {
    paragraphs: [
      "Erfelek çevresindeki yerleşim izleri tarih öncesine uzanır. Harman Tepe’de Geç Kalkolitik Çağ, Yama Tepe’de ise Erken Tunç Çağı buluntuları kaydedilmiştir.",
      "Bugünkü ilçe merkezi geçmişte Cumayanı, ardından Karasu adıyla anıldı. Yerleşim ilçe statüsü kazandığında, çevresindeki ormanların adı olan Erfelek’i aldı.",
    ],
    sources: [{ label: "Sinop Valiliği — Erfelek", href: "https://www.sinop.gov.tr/erfelek" }],
  },
  gerze: {
    paragraphs: [
      "Sorkun Vadisi ve Asar Tepe’deki arkeolojik bulgular, Gerze çevresinin eski yerleşim tarihine ışık tutar. Gerze 1920’de ilçe statüsü kazandı.",
      "13 Şubat 1956’daki büyük yangın, ilçe merkezinin tarihinde bir dönüm noktası oldu. Yangının ardından Gerze yeniden inşa edildi ve bugünkü yerleşim dokusunun önemli bir bölümü bu süreçte şekillendi.",
    ],
    sources: [{ label: "Sinop Valiliği — Gerze", href: "https://www.sinop.gov.tr/gerze" }],
  },
  sarayduzu: {
    paragraphs: [
      "Eskiden Kızıloğlan adıyla anılan yerleşimin adı 1954’te Saraydüzü olarak değiştirildi. Valiliğin aktardığı yerel anlatı, yeni adı Tepeköy yakınlarında aynı adla anılan eski bir yerleşimle ilişkilendirir.",
      "Saraydüzü uzun süre Boyabat’a bağlı bir bucaktı. 1990’da 3644 sayılı Kanun ile ilçe statüsü kazandı.",
    ],
    sources: [{ label: "Sinop Valiliği — Saraydüzü", href: "https://www.sinop.gov.tr/sarayduzu" }],
  },
  turkeli: {
    paragraphs: [
      "Türkeli’nin eski adlarına dair anlatılarda Yarna ve Gemiyanı geçer. Sinop Valiliği, bu adların kökeni hakkında farklı görüşler bulunduğunu ve yazılı kaynakların sınırlı olduğunu belirtir.",
      "Cumhuriyetin ilk yıllarında Ayancık’a bağlı olan Türkeli, 1 Mayıs 1957’de ilçe oldu.",
    ],
    sources: [{ label: "Sinop Valiliği — Türkeli", href: "https://www.sinop.gov.tr/turkeli" }],
  },
} satisfies Record<(typeof districtOrder)[number], History>;
