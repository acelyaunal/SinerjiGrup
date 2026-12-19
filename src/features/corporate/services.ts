export type Service = {
  slug: string;
  name: string;
  headline: string;
  intro: string;
  needs: string;
  scope: readonly string[];
  steps: readonly string[];
  faq: readonly [question: string, answer: string][];
  related: readonly string[];
  resource: { href: string; label: string };
  approval?: { date: string; source: string; expertise: string };
};

export const services: readonly Service[] = [
  {
    slug: "gayrimenkul-danismanligi", name: "Gayrimenkul danışmanlığı",
    headline: "Taşınmaz kararında doğru sorular",
    intro: "Alım, satım veya kiralama öncesinde kullanım amacını, konumu ve karşılaştırma ölçütlerini belirlemeye yönelik görüşme taslağı.",
    needs: "Mahalle seçimini daraltmak, taşınmazları aynı ölçütlerle karşılaştırmak veya mülkünü satışa hazırlamak isteyenler için.",
    scope: ["Konum ve kullanım öncelikleri", "İlan bilgilerinin karşılaştırılması", "Görüşme ve yerinde inceleme hazırlığı"],
    steps: ["Kullanım amacını ve zamanlamayı yazın.", "Seçenekleri karşılaştıracağınız ölçütleri belirleyin.", "Yerinde teyit gerektiren bilgileri listeleyin."],
    faq: [["Görüşmeye hangi bilgilerle başlayabilirim?", "İlçe veya mahalle, taşınmaz türü ve hedeflediğiniz işlem iyi bir başlangıçtır."], ["Bu görüşme resmî değerleme raporu içerir mi?", "Bu taslağın kapsamı karşılaştırma ve görüşme hazırlığıdır. Resmî değerleme raporu kapsam dışıdır."]],
    related: ["finans-danismanligi", "yatirim-danismanligi"],
    resource: { href: "/gayrimenkul", label: "Sinop portföy araması" },
  },
  {
    slug: "finans-danismanligi", name: "Finans danışmanlığı",
    headline: "Bütçenin bütününe bakmak",
    intro: "Bir satın alma veya işletme kararı öncesinde giderleri, ödeme takvimini ve nakit ihtiyacını düzenlemeye yönelik görüşme taslağı.",
    needs: "Tek seferlik maliyetlerle düzenli giderleri ayırmak ve farklı ödeme senaryolarını karşılaştırmak isteyenler için.",
    scope: ["Gelir ve gider kalemlerini gruplama", "Ödeme takvimini taslaklaştırma", "Nakit ihtiyacına ilişkin varsayımları kaydetme"],
    steps: ["Karara konu olan giderleri çıkarın.", "Ödeme tarihlerini ve düzenli maliyetleri işaretleyin.", "Varsayımlar değiştiğinde bütçenin nasıl etkilendiğini gözden geçirin."],
    faq: [["Kredi başvurum işleme alınır mı?", "Bu içerik bütçe hazırlığına odaklanır. Kredi başvuruları için ilgili finans kuruluşunun kanallarına başvurulur."]],
    related: ["gayrimenkul-danismanligi", "kurumsal-danismanlik"],
    resource: { href: "/bilgi-merkezi/gayrimenkul-karsilastirma", label: "Toplam maliyeti karşılaştırma rehberi" },
  },
  {
    slug: "yatirim-danismanligi", name: "Yatırım danışmanlığı",
    headline: "Karardan önce seçenekleri tartmak",
    intro: "Gayrimenkul kararında amaç, süre, toplam maliyet ve belirsizlikleri karşılaştırmaya yönelik genel görüşme taslağı.",
    needs: "Önceliklerini yazılı hâle getirmek ve farklı kullanım senaryolarının maliyetlerini değerlendirmek isteyenler için.",
    scope: ["Amaç ve zaman ufku", "Karşılaştırma ölçütleri", "Belirsizliklerin ve ilave araştırma konularının kaydı"],
    steps: ["Hedefi ve karar süresini belirleyin.", "Alternatifleri aynı varsayımlarla karşılaştırın.", "Hangi bilgilerin bağımsız teyit gerektirdiğini işaretleyin."],
    faq: [["Belirli bir finansal ürün öneriliyor mu?", "Bu taslak genel karar hazırlığıyla sınırlıdır. Finansal araç tavsiyesi ve getiri taahhüdü kapsam dışıdır."]],
    related: ["finans-danismanligi", "gayrimenkul-danismanligi"],
    resource: { href: "/bilgi-merkezi/konut-fiyat-endeksi", label: "Konut fiyat endeksi rehberi" },
  },
  {
    slug: "kurumsal-danismanlik", name: "Kurumsal danışmanlık",
    headline: "Bir iş kararını uygulanabilir adımlara indirmek",
    intro: "İşletmelerin bir kararın kapsamını, sorumlulukları ve takip adımlarını tanımlamasına yönelik görüşme taslağı.",
    needs: "Aynı konuya farklı ekiplerin baktığı ve kararın kim tarafından, hangi bilgiyle alınacağının netleşmesi gereken işletmeler için.",
    scope: ["Mevcut iş akışını tarif etme", "Sorumluluk ve teslim noktalarını belirleme", "Takip sıklığını ve karar ölçütlerini yazma"],
    steps: ["Kararın etkilediği ekipleri belirleyin.", "Mevcut işleyişi bir örnek üzerinden inceleyin.", "Sonraki adımları ve sorumluları kaydedin."],
    faq: [["Her işletme aynı süreçle mi başlar?", "İlk görüşme konusu, işletmenin önceliği ve kararın kimleri etkilediği üzerinden belirlenir."]],
    related: ["finans-danismanligi", "kooperatif-danismanligi", "dernek-danismanligi"],
    resource: { href: "/kurumsal/hakkimizda", label: "Kurumsal geçmişi okuyun" },
  },
  {
    slug: "kooperatif-danismanligi", name: "Kooperatif danışmanlığı",
    headline: "Ortak kararların izini sürmek",
    intro: "Kooperatif yönetiminde gündem, görev dağılımı ve ortaklara yapılan bilgilendirmenin düzenlenmesine yönelik görüşme taslağı.",
    needs: "Takibi gereken kararları ve ortakların hangi konuda ne zaman bilgilendirileceğini netleştirmek isteyen ekipler için.",
    scope: ["Gündem ve karar takibi", "Ortaklara bilgi akışı", "Toplantı hazırlığı ve sorumluluk listesi"],
    steps: ["Takibi gereken kararları bir araya getirin.", "Her iş için sorumlu ve hedef tarih belirleyin.", "Bir sonraki toplantı için açık konuları ayırın."],
    faq: [["Resmî belge veya hukuki görüş hazırlanır mı?", "Bu içerik idari hazırlıkla sınırlıdır. Resmî belge ve hukuki görüş talepleri ilgili yetkili uzmana yöneltilir."]],
    related: ["kurumsal-danismanlik", "dernek-danismanligi"],
    resource: { href: "/kurumsal/yetki-belgeleri", label: "Yetki belgeleri sayfası" },
  },
  {
    slug: "dernek-danismanligi", name: "Dernek danışmanlığı",
    headline: "Gönüllü emek için açık bir iş planı",
    intro: "Faaliyet planı, görev paylaşımı ve üye iletişimi konularına odaklanan bir görüşme taslağı.",
    needs: "Bir etkinliği veya çalışma dönemini planlayan, gönüllüler arası iş paylaşımını netleştirmek isteyen dernek ekipleri için.",
    scope: ["Faaliyet ve tarih planı", "Gönüllü görevlerinin tanımlanması", "Üye iletişiminde sorumluluk dağılımı"],
    steps: ["Faaliyetin amacını ve hedef kitleyi belirleyin.", "Görevleri ve teslim tarihlerini listeleyin.", "Etkinlik sonrasında hangi kayıtların değerlendirileceğini planlayın."],
    faq: [["Dernek kuruluş işlemleri bu kapsamda mı?", "Taslak faaliyet ve iletişim hazırlığına odaklanır. Kuruluş işlemleri ve hukuki sorular için ilgili yetkili mercilerle görüşülür."]],
    related: ["kurumsal-danismanlik", "kooperatif-danismanligi"],
    resource: { href: "/kurumsal/hakkimizda", label: "Kurumsal bilgiler" },
  },
  {
    slug: "sigorta", name: "Sigorta",
    headline: "Teminatı anlamakla başlayan hazırlık",
    intro: "Sigorta ihtiyacını belirlerken yetkili bir sigorta kuruluşuna sorulacak soruları derlemeye yönelik içerik taslağı.",
    needs: "Teklifleri incelerken teminat, istisna ve muafiyet başlıklarını ayrı ayrı anlamak isteyenler için.",
    scope: ["Sigortalanacak varlık ve kullanım biçimi", "Teminat ve istisnalara ilişkin sorular", "Yetkili sağlayıcıyla yapılacak görüşmeye hazırlık"],
    steps: ["Sigortalanacak varlık ve kullanımını tarif edin.", "Tekliflerde karşılaştırılacak başlıkları belirleyin.", "Belirsiz maddeler için yetkili sağlayıcıdan açıklama isteyin."],
    faq: [["Bu sayfadan poliçe düzenlenir mi?", "Bu içerik taslağında teklif alma, aracılık ve poliçe düzenleme işlemi bulunmaz."]],
    related: ["gayrimenkul-danismanligi", "finans-danismanligi"],
    resource: { href: "/kurumsal/yetki-belgeleri", label: "Yetki belgeleri sayfası" },
  },
];

export function visibleServices(includeDrafts: boolean, catalog: readonly Service[] = services) {
  return catalog.filter(({ approval }) => Boolean(approval) || includeDrafts);
}
