import { company } from "@/config/company";

export const corporatePages = [
  {
    slug: "hakkimizda", title: "Hakkımızda",
    headline: "Sinop’ta kurulan bir danışmanlık markası",
    intro: "Sinerji Group’un kuruluş hikâyesi ve Sinop’taki çalışmaları.",
    heading: "Kuruluş hikâyesi",
    body: `${company.history.founder}, ${company.history.year} yılında danışmanlık çalışmalarını yeni bir ekiple Sinop’ta sürdürmek üzere Sinerji Group’un kuruluşunu duyurdu.`,
  },
  {
    slug: "kurucumuz", title: "Kurucumuz",
    headline: company.history.founder,
    intro: "Numan Ogün Öztürk’ün danışmanlık çalışmaları ve kuruluş süreci.",
    heading: company.history.founder,
    body: `${company.history.founder}, ${company.history.year} tarihli açıklamasında danışmanlık alanındaki çalışmalarından ve Sinop’ta birlikte çalışmaya başladığı ekipten söz etti. Açıklama dönemin kuruluş sürecini anlatıyor.`,
  },
  {
    slug: "kadromuz", title: "Kadromuz",
    headline: "Güncel ekip bilgileri",
    intro: "Kurucumuzu ve yayımlanan mesleki profilleri tanıyın.",
    heading: "Ekip profilleri",
    body: "Güncel ekip profilleri yayımlandığında bu sayfada yer alacak.",
  },
  {
    slug: "degerlerimiz", title: "Kurumsal Değerlerimiz",
    headline: "Bilgi, şeffaflık ve sorumluluk",
    intro: "Karar süreçlerimizi yönlendiren çalışma ilkeleri.",
    heading: "Çalışma ilkelerimiz",
    body: "Yerel koşulları, görüşmenin kapsamını ve doğrulanabilir bilgileri karar sürecinin başında birlikte değerlendiririz.",
  },
  {
    slug: "yetki-belgeleri", title: "Yetki Belgelerimiz",
    headline: "Mesleki belge ve kayıt bilgileri",
    intro: "Yayımlanan belgeler, belge numarası ve düzenleyen kurum bilgisiyle listelenir.",
    heading: "Yayımlanan belgeler",
    body: "Bu sayfada şu anda yayımlanmış yetki belgesi bulunmuyor.",
  },
] as const;

export const corporateLinks = corporatePages.map(({ slug, title }) => ({
  href: `/kurumsal/${slug}`,
  label: title,
}));

export const corporatePrinciples = [
  ["Yerel bilgi", "Sinop’ta konumu değerlendirirken mahalle, ulaşım ve günlük yaşamı birlikte ele alırız."],
  ["Açık iletişim", "Görüşme kapsamını, dayandığımız bilgileri ve sonraki adımları paylaşırız."],
  ["Somut karşılaştırma", "Seçenekleri ihtiyaç, bütçe ve doğrulanabilir bilgiler üzerinden karşılaştırırız."],
] as const;

export const founderHistory = [
  { year: 2017, body: "Öztürk, kuruluş duyurusunda danışmanlık yolculuğunun Göktürk Danışmanlık ile başladığını belirtti." },
  { year: company.history.year, body: "Danışmanlık çalışmalarını Sinop’ta yeni bir ekiple sürdürmek üzere Sinerji Group’un kuruluşunu duyurdu." },
] as const;
