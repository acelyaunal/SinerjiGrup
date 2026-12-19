import { company } from "@/config/company";
import { founderSlug, type Profile } from "./model";

export const founderContent = {
  slug: founderSlug,
  name: company.history.founder,
  title: "Kurucu ve şirket müdürü",
  portrait: "/media/team/numan-ogun-ozturk.webp",
  linkedin: company.founderLinkedIn?.value,
  email: company.email?.value,
  bio: [
    "Numan Ogün Öztürk, Sinerji Group’un kurucusu ve şirket müdürüdür. Meslek hayatına 1988’de kamu sektöründe muhasebe alanında başladı. Yapı Kredi’de Kastamonu’da bankacılık görevi üstlendi, ardından Bafra, Tokat ve Sinop’ta şube müdürlüğü yaptı. Bankacılık kariyerini Türk Ekonomi Bankası’nın Sinop ve Amasya şubelerindeki yöneticilik görevleriyle sürdürdü.",
    "Bankacılığın ardından TYAB’da genel koordinatörlük, Aynes’te finans müdürlüğü ve Göktürk Danışmanlık’ta danışmanlık görevleri üstlendi. İktisat ve emlak yönetimi eğitimi, bankacılık ve şirket finansmanı deneyiminin akademik temelini oluşturuyor.",
  ].join("\n\n"),
  timeline: [
    "Sinerji Group · Kurucu ve şirket müdürü",
    "2021’den itibaren · TYAB, Aba Danışmanlık ve A!Enerji grup şirketlerinde genel koordinatörlük (özgeçmiş beyanı)",
    "2019–2021 · Göktürk Danışmanlık bünyesinde danışmanlık",
    "2017–2019 · Aynes, Finans Müdürü · Acıpayam, Denizli",
    "2015–2017 · TYAB, Genel Koordinatör",
    "2012–2015 · Türk Ekonomi Bankası, Şube Müdürü · Sinop ve Amasya",
    "2001–2012 · Yapı Kredi, Şube Müdürü · Bafra, Tokat ve Sinop",
    "1990–2001 · Yapı Kredi, Gişe görevlisi · Kastamonu",
    "1988–1990 · Orman işletmesinde muhasebe ve satış",
  ],
  specialties: ["Finans yönetimi", "Muhasebe", "Bankacılık", "Ekip yönetimi", "SAP", "Emlak yönetimi"],
  education: [
    "Anadolu Üniversitesi · Emlak Yönetimi, ön lisans · 2021–2023",
    "İstanbul Üniversitesi · İktisat, lisans · 1982–1986",
    "Ankara Üniversitesi · Adalet Yüksekokulu, ön lisans · 1981–1982",
  ],
  seoTitle: "Numan Ogün Öztürk · Sinerji Group Kurucusu",
  seoDescription: "Sinerji Group kurucusu Numan Ogün Öztürk’ün bankacılık, finans yönetimi ve danışmanlık kariyeri ile eğitim geçmişi.",
} satisfies Partial<Profile>;
