const tkgm={label:"TKGM · Tapu işlemleri rehberi",href:"https://www.tkgm.gov.tr/sites/default/files/2022-02/Tapu%20%C4%B0%C5%9Flemleri%20Rehberi%20word%202022%20%C3%A7al%C4%B1%C5%9Fma%281%29_A_0.pdf"};
const parsel={label:"TKGM · Parsel Sorgu",href:"https://parselsorguv2.tkgm.gov.tr/"};
const imar={label:"Sinop Belediyesi · E-imar bilgilendirmesi",href:"https://www.sinop.bel.tr/haberler/sinop-un-imari-bir-tik-uzaginizda/"};
const mahalle={label:"Sinop Belediyesi · Mahallelerimiz",href:"https://www.sinop.bel.tr/mahallelerimiz/yonetim-semasi.html"};
const deprem={label:"AFAD · Türkiye Deprem Tehlike Haritası",href:"https://afad.gov.tr/turkiye-deprem-tehlike-haritasi"};
const kfe={label:"TCMB · Konut Fiyat Endeksi metaverisi",href:"https://www.tcmb.gov.tr/wps/wcm/connect/b4628fa9-11a7-4426-aee6-dae67fc56200/KFE-Metaveri.pdf?MOD=AJPERES"};
const bolge={label:"Sinop İl Kültür ve Turizm Müdürlüğü · Coğrafi konum",href:"https://sinop.ktb.gov.tr/TR-168345/cografi-konum.html"};
const ulasim={label:"Sinop İl Kültür ve Turizm Müdürlüğü · Ulaşım",href:"https://sinop.ktb.gov.tr/TR-168525/ulasim.html"};
const eids={label:"Ticaret Bakanlığı · EİDS",href:"https://eids.ticaret.gov.tr/"};

type Draft = {
  slug:string; title:string; kind:"article"|"regional_guide"|"market_report"; district?:string;
  editorial:{summary:string;sources:typeof tkgm[];sections:{key:string;heading:string;body:string}[];photo?:string;market?:{period:string;basis:string;limitations:string}};
};

const briefs = [
  ["sinopta-satis-sureci", "Sinop’ta gayrimenkul satış süreci nasıl ilerler?", "Satış öncesi belge ve iletişim hazırlığı için inceleme dosyası.", "İşlemden önce hangi belgelerin güncel olduğunu ve ilan yetkisinin hangi kaynaktan teyit edileceğini kaydedin.", eids],
  ["konut-kredisi", "Konut kredisi kullanmadan önce bilinmesi gerekenler", "Ödenecek toplam tutarı, vade ve aylık yükle birlikte değerlendirin.", "Farklı teklifleri aynı vade ve peşinat üzerinden karşılaştırmak için bir tablo hazırlayın.", tkgm],
  ["tarla-ve-imarli-arsa", "Tarla ile imarlı arsa arasındaki farklar", "İlan başlığından bağımsız olarak parsel kaydını ve kullanım koşullarını kontrol edin.", "Parsel kimliğini alın ve kullanım koşullarını ilgili idareden yazılı olarak teyit edin.", parsel],
  ["gayrimenkul-yatirim-riski", "Gayrimenkul yatırımında risk değerlendirmesi", "Kullanım, maliyet, likidite ve teknik inceleme için ayrı risk kalemleri çıkarın.", "Olası gider artışını ve mülkün beklenenden daha uzun süre boş kalmasını ayrı senaryolarla değerlendirin.", deprem],
  ["isletmelerde-finansal-yonetim", "İşletmeler için finansal yönetim", "Tahsilat ve ödeme tarihlerini görünür kılan bir nakit akışı çalışma planı.", "Tahsilatları beklenen tarihe göre listeleyin ve gecikme halinde hangi ödemelerin öncelikli olduğunu belirleyin.", null],
  ["kooperatif-yonetimi", "Kooperatif yönetiminde dikkat edilmesi gerekenler", "Karar, belge, sorumluluk ve takvim takibi için inceleme taslağı.", "Her kararın sahibi, tarihi ve dayanak belgesi için tek bir çalışma dosyası oluşturun.", null],
] as const;

const additionalDrafts: Draft[] = briefs.map(([slug, title, summary, body, source]) => ({
  slug, title, kind: "article", editorial: {
    summary, sources: source ? [source] : [],
    sections: [
      { key: "hazirlik", heading: "İncelemeye hazırlanın", body },
      { key: "kontrol", heading: "Yayın öncesi kaynak kontrolü", body: "Editör, başlığın kapsamını, güncel birincil kaynakları ve uygun uzman incelemesini kayda geçirdikten sonra çalışma metnini tamamlar." },
    ],
  },
}));

export const drafts:readonly Draft[]=[
  ...additionalDrafts,
  {
    slug:"sinopta-ev-alirken",title:"Sinop’ta ev alırken nelere dikkat edilmeli?",kind:"article",
    editorial:{
      summary:"Bir konut ziyaretini, belge ve maliyet karşılaştırmasına dönüştürmek için hazırlık sırası.",
      sections:[
        {key:"yerinde-inceleme",heading:"Günlük rotanızı evden başlayarak deneyin",body:"İlanı açmadan önce iş, okul veya sağlık ulaşımı için üç güzergâh yazın. Evden bu noktalara yoğun saatte yürümeyi deneyin. Sokakta eğimi ve durak erişimini, evde ise gün ışığı, havalandırma ve bakım ihtiyacını ayrı kaydedin."},
        {key:"belgeler",heading:"İlan bilgilerini belgeyle karşılaştırın",body:"Adres, bağımsız bölüm ve kullanım bilgilerini yetkili kanallardan doğrulamak üzere bir liste hazırlayın. Yapının güvenliği için haritadaki tehlike bilgisini tek başına yeterli kabul etmeyin. Gerekirse yapıya ilişkin bağımsız teknik görüş isteyin."},
        {key:"butce",heading:"Fiyatın yanına ilk yıl giderlerini yazın",body:"Karşılaştırma tablosuna ilan fiyatının yanında tadilat, taşınma, aidat ve düzenli bakım için ayrı satırlar ekleyin. Bilinmeyen giderleri boş bırakmak yerine kimin, ne zaman doğrulayacağını yazın."},
      ],sources:[tkgm,deprem,mahalle],
    },
  },
  {
    slug:"sinop-arsa-arazi-alim-rehberi",title:"Sinop’ta arsa ve arazi alım rehberi",kind:"article",
    editorial:{
      summary:"Parseli haritada bulduktan sonra kullanım koşullarını ve erişimi hangi sırayla inceleyeceğinizi planlayın.",
      sections:[
        {key:"kimlik",heading:"Parselin kimliğiyle başlayın",body:"İl, ilçe, mahalle ya da köy ile ada ve parsel bilgilerini aynı dosyada tutun. Resmî sorgudaki sınır görünümünü, ilan görseli ve yerinde gösterilen alanla karşılaştırın. Görsel farklıysa sınır konusunda sonuç çıkarmadan yetkili bir uzmandan teyit alın."},
        {key:"kullanim",heading:"Kullanım ve erişim için ayrı doğrulama isteyin",body:"Hedefinizi tarımsal kullanım, mevcut kullanım veya yapılaşma olarak açıkça yazın. Yetkili idareden parsel bazında imar bilgisini ve gerekli belgeleri isteyin. İnternet ekranındaki bilgi ile resmî işlemde kullanılacak belgeyi ayırın. Fiziksel yol ile resmî erişim hakkını ayrı inceleyin."},
      ],sources:[parsel,imar],
    },
  },
  {
    slug:"sinop-mahalleleri-yasam-rehberi",title:"Sinop mahalleleri yaşam rehberi",kind:"article",
    editorial:{
      summary:"Mahalle adlarını resmî kayıtla eşleştirin ve ulaşım ile günlük ihtiyaçları yerinde karşılaştırın.",
      sections:[
        {key:"resmi-ad",heading:"Aramanızı resmî mahalle adlarıyla düzenleyin",body:"Sinop Belediyesi, Ada ve Gelincik dâhil merkez mahallelerini kendi listesinde yayımlar. Aynı bölgede kullanılan mevki adıyla resmî mahalle adını karıştırmamak için ilan adreslerini belediyenin listesiyle eşleştirin. Günlük yaşam ölçütlerinizi bundan sonra aynı tabloya ekleyin."},
        {key:"karsilastirma",heading:"İki ziyaret, iki farklı saat",body:"İlk ziyarette toplu ulaşım, alışveriş ve yürüme güzergâhlarını deneyin. İkinci ziyarette farklı saat seçip gürültü, aydınlatma, park ve eğim gibi koşulları gözlemleyin. Ölçümleriniz hangi sokak ve saat için geçerliyse onu not alın."},
      ],sources:[mahalle,ulasim],
    },
  },
  {
    slug:"tapu-islemleri-rehberi",title:"Tapu işlemleri hakkında bilinmesi gerekenler",kind:"article",
    editorial:{
      summary:"Başvuru, belge kontrolü ve işlem gününe hazırlık için resmî kanalları bir araya getiren rehber.",
      sections:[
        {key:"basvuru",heading:"İşlem türünü ve başvuru kanalını belirleyin",body:"TKGM rehberi, bazı taşınmaz işlemleri için Web Tapu üzerinden başvuru ve belge iletimi yapılabildiğini açıklar. Satış veya temsil gibi işlem ayrıntılarını belirleyip güncel belge listesini resmî kanaldan kontrol edin. Tereddütte doğrudan yetkili tapu müdürlüğüne danışın."},
        {key:"kayit",heading:"İşlem öncesi teyit dosyası tutun",body:"İşlem tarafları, taşınmaz bilgisi, başvuru numarası ve resmî bildirim tarihini ayrı kaydedin. Ödeme ve randevu bilgilerini resmî kanaldan doğrulayın. Kişisel belgeleri açık mesajlaşma gruplarına göndermeyin."},
      ],sources:[tkgm],
    },
  },
  {
    slug:"konut-aliminda-finansal-planlama",title:"Konut alımında finansal planlama",kind:"article",
    editorial:{
      summary:"Alım bütçesini, ödemelerin zamanını ve farklı gider senaryolarını karşılaştırma yöntemi.",
      sections:[
        {key:"nakit",heading:"Satın alma fiyatından ödeme takvimine geçin",body:"Peşin ödemeyi, işlem masraflarını ve taşınma bütçesini gerçekleşecekleri aya yazın. Kredi değerlendirecekseniz farklı tekliflerde vade ve toplam geri ödemeyi aynı tabloda karşılaştırın. Masraf ve gider varsayımlarının hangi tarihte teyit edildiğini kaydedin."},
        {key:"senaryo",heading:"Bütçeyi birden fazla durumda deneyin",body:"Her ay karşılanabilecek tutarı yazarken tadilatın ertelenemediği veya düzenli giderin arttığı bir senaryo da oluşturun. Piyasa endeksleri fiyat hareketine bağlam sağlar. Evin maliyetini belirlerken belgeye dayalı teklifleri ve kendi ödeme planınızı ayrı tutun."},
      ],sources:[tkgm,kfe],
    },
  },
  {
    slug:"gayrimenkul-satisina-hazirlik",title:"Gayrimenkul satışına hazırlık",kind:"article",
    editorial:{
      summary:"İlan hazırlığında bilgi doğrulaması, görsel seçim ve gösterim planı için çalışma sırası.",
      sections:[
        {key:"liste",heading:"Alıcının ilk görüşmede soracağı bilgileri derleyin",body:"Alan, bina durumu, düzenli giderler ve kullanım bilgilerini dayanağıyla birlikte yazın. Teyidi eksik alanları ilan metnine kesin bilgi olarak eklemeyin. Mülkün mevcut durumunu gösteren güncel fotoğraflar seçin ve görüntülerde kişisel belge bulunmadığını kontrol edin."},
        {key:"yetki",heading:"İlan öncesi yetki ve gösterim sürecini ayırın",body:"Elektronik ilan yetkisi gereken durumlarda Ticaret Bakanlığının EİDS yönlendirmesini inceleyin. Gösterim için uygun zamanları, taşınmazın kullanım durumunu ve takip edilecek iletişim kanalını önceden belirleyin. Her adımı kimin doğruladığını kendi kaydınıza yazın."},
      ],sources:[eids,tkgm],
    },
  },
  {
    slug:"gayrimenkul-fiyatlarini-etkileyen-faktorler",title:"Gayrimenkul fiyatlarını etkileyen faktörler",kind:"article",
    editorial:{
      summary:"Konum, yapı, alan ve veri türü ayrımını kullanarak daha karşılaştırılabilir bir emsal tablosu hazırlayın.",
      sections:[
        {key:"emsal",heading:"Benzer görünen ilanları aynı ölçütle sınayın",body:"Kullanım türünü, konumu, bina yaşını, katı ve ölçüm biçimini birlikte karşılaştırın. Brüt alanı verilen bir ilanı net alanlı bir ilanla doğrudan m² fiyatında karşılaştırmayın. Sonuç üzerinde etkili olabilecek bakım veya tadilat ihtiyacına ayrı bir not ekleyin."},
        {key:"veri",heading:"İlan fiyatı, satış fiyatı ve endeks ayrı veridir",body:"İlan bedeli satıcının veya kiraya verenin talebidir. Gerçekleşen işlem bedelini kendi kaynağıyla ayrı kaydedin. TCMB Konut Fiyat Endeksi piyasa hareketini izlemek için hesaplanır. Tek bir Sinop mahallesinin satış fiyatı serisi olarak kullanılmamalıdır."},
      ],sources:[kfe],
    },
  },
  {
    slug:"merkez-bolge-dosyasi",title:"Sinop Merkez",kind:"regional_guide",district:"merkez",
    editorial:{
      summary:"Sinop Merkez için coğrafya, mahalle ve ulaşım kaynaklarıyla hazırlanan editoryal dosya.",
      sections:[
        {key:"overview",heading:"Merkez ilçeyi tanımak",body:"İl Kültür ve Turizm Müdürlüğü Sinop’un Boztepe Yarımadası üzerindeki konumunu ve iki limanını açıklar. Konut araştırmasına resmî mahalle adlarını belediye listesinden eşleştirerek başlayın."},
        {key:"location",heading:"Yarımada ve liman çevresi",body:"Kıyı çizgisi ile günlük ulaşımı farklı ölçütler olarak kaydedin. İncelemek istediğiniz taşınmazın yaya rotasını yerinde yürüyüp eğim ve giriş koşullarını kendi ihtiyaçlarınızla karşılaştırın."},
      ],sources:[bolge,mahalle,ulasim],photo:"sinop-merkez",
    },
  },
  {
    slug:"sinop-piyasa-raporu-taslagi",title:"Sinop piyasa raporu çalışma dosyası",kind:"market_report",
    editorial:{
      summary:"Sinop raporu için veri kapsamı, örneklem ve kavramların kaydedileceği inceleme dosyası.",
      sections:[
        {key:"kaynak",heading:"Kaynak ve dönem kaydı",body:"Yayımdan önce gözlem tarihi, bölge, işlem türü, örneklem sayısı ve tekrarları eleme yöntemi kaydedilir. Sonuçlar yalnızca karşılaştırılabilir kayıtlar üzerinden sunulur."},
        {key:"sinir",heading:"İlan ile satış bedelinin ayrımı",body:"İlan fiyatı gözlemleri, gerçekleşen satış veya tapu işlem bedellerinden ayrı tutulur. Bölgesel endeks verisi bu serilerle aynı ölçek üzerinde gösterilmez."},
      ],sources:[kfe],market:{period:"",basis:"asking",limitations:"Onaylı ve belgelenmiş yerel örneklem hazır olduğunda bütün alanlar doldurulacak."},
    },
  },
];
