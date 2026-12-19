import "server-only";
import { company, instagram } from "@/config/company";
import { mediaInventory } from "./media";
import type { Certificate, CompanyProfile, ContentVerification, Evidence, FounderProfile, Service, SocialProfile, SourceReference, TeamMember, VerificationStatus } from "./types";

const date = "2026-12-01";
const office = "https://www.hepsiemlak.com/emlak-ofisi/sinop-sinerji-danismanlik-121624";
const market = "https://sinopsinerjigroup.sahibinden.com/hakkimizda";
const listing = "https://www.hepsiemlak.com/sinop-merkez-uzungurgen-uzungurgen-satilik/bahce/121624-323";
const credentials = "https://www.hepsiemlak.com/sinop-ayancik-cevizli-satilik/dukkan-magaza/121624-202";
const ttbs = "https://ttbs.gtb.gov.tr/Home/BelgeSorgula";
const founderLink = "https://www.linkedin.com/in/numan-og%C3%BCn-%C3%B6zt%C3%BCrk-56666a66/";
const secondary = "https://www.signalhire.com/profiles/numan-ogun-ozturk/239170928";
const announcement = company.history.href;
const top = "https://topragim.com.tr/uzmanlar/sinop-sinerji-danismanlik-ltd-sti";

function draft(sourceUrls: readonly string[] = [], verificationStatus: VerificationStatus = "needs_confirmation"): ContentVerification {
  return { sourceUrls, researchedAt: date, lastVerifiedAt: null, verificationStatus, approvedBy: null, approvedAt: null, publicationStatus: "draft" };
}

function evidence<T>(value: T, sourceUrls: readonly string[] = [], verificationStatus?: VerificationStatus): Evidence<T> {
  return { value, ...draft(sourceUrls, verificationStatus) };
}

const companyDraft: CompanyProfile = {
  brandName: company.brandName, aliases: ["Sinerji Grup", "Sinop Sinerji Group", "Sinop Sinerji Danışmanlık"],
  legalName: evidence("Sinop Sinerji Danışmanlık ve Ticaret Limited Şirketi", [listing]),
  established: evidence(company.history.year, [announcement]), structure: evidence("Tek ortaklı limited şirket", [market]),
  location: {
    country: "Türkiye", province: "Sinop", district: "Merkez",
    address: evidence("Kefevi Mahallesi, Hakimiyet Caddesi, Toralıoğlu Apartmanı, No: 32/A, 57100 Sinop Merkez / Sinop, Türkiye"),
    coordinates: null,
  },
  phone: evidence("+905438335757"), secondaryPhone: evidence("+905322116239"), whatsapp: evidence("+905438335757"),
  languages: evidence(["tr", "en"], [office], "source_supported"),
  domain: null, email: null, hours: null, taxOffice: null, taxNumber: null, mersisNumber: null, googleBusinessProfile: null,
};

const founder: FounderProfile = {
  fullName: company.history.founder, title: "Kurucu | Bankacılık ve Finans Deneyimi",
  linkedinUrl: founderLink, portrait: null, message: null,
  biography: "Bankacılık sektöründe edindiği uzun yıllara dayanan mesleki birikimi, finans yönetimi ve kurumsal danışmanlık deneyimiyle birleştiren Numan Ogün Öztürk, Sinerji Group’un kurucusudur.\n\nYapı Kredi ve Türk Ekonomi Bankası bünyesinde şube müdürlüğü görevlerinde bulunan Öztürk, bankacılık kariyerinin ardından finans yönetimi, koordinasyon ve danışmanlık alanlarında çalışmalarını sürdürmüştür.\n\n2024 yılında kurulan Sinerji Group ile gayrimenkul, finans ve kurumsal danışmanlık alanlarındaki deneyimini Sinop’un yerel dinamikleriyle bir araya getirmektedir.\n\nProfesyonel yaklaşımının temelinde güven, şeffaflık, doğru bilgiye dayalı karar alma ve uzun vadeli değer oluşturma anlayışı bulunmaktadır.",
  experience: evidence("Tanıtımdaki 27 yıl bankacılık ve 16 yıl şube müdürlüğü iddiaları, aktarılan kariyer tarihleriyle tam örtüşmüyor.", [market, secondary]),
  timeline: evidence([
    ["1988–1990", "Sinop Devlet Orman İşletmesi"], ["1990–2001", "Yapı Kredi · Bankacılık"],
    ["2001–2012", "Yapı Kredi · Şube müdürlüğü"], ["2012–2015", "TEB · Şube müdürlüğü"], ["2015", "Bankacılıktan emeklilik"],
    ["2015–2022", "Finans, koordinasyon ve danışmanlık"], ["2017–2019", "Aynes · Finans müdürlüğü"],
    ["2022–2024", "Göktürk Danışmanlık"], ["2024–günümüz", "Sinop Sinerji Danışmanlık · Sahiplik teyidi bekliyor"],
  ].map(([period, description]) => ({ period, description })), [secondary, announcement]),
  education: evidence(["İstanbul Üniversitesi", "Anadolu Üniversitesi", "Ankara Üniversitesi"], [secondary]),
  verification: draft([founderLink, secondary, announcement]),
};

const team: TeamMember[] = [
  ["yilmaz-oz", "Yılmaz Öz", "Gayrimenkul danışmanı", office], ["oz-cetin", "Öz Çetin", "Ofis asistanı", office],
  ["ilker-cetin", "İlker Çetin", "Ofis asistanı", ""], ["buse-bas", "Buse Baş", "", ""],
  ["mert-karabulut", "Mert Karabulut", "", announcement], ["umit-tekneci", "Ümit Tekneci", "", announcement],
  ["ozkan-kandemir", "Özkan Kandemir", "", announcement], ["fatih-yunus-bal", "Fatih Yunus Bal", "", announcement],
].map(([id, fullName, title, source], displayOrder) => ({
  id, fullName, title: title || null, displayOrder, biography: null, professionalExperience: null, specialties: [], photo: null,
  linkedinUrl: null, ...draft(source ? [source] : []),
}));

const services: Service[] = [
  { id: "gayrimenkul-danismanligi", title: "Gayrimenkul danışmanlığı", proposedScope: ["Alım, satış ve kiralama", "Konut, ticari taşınmaz, arsa ve tarım arazisi", "Portföy yönetimi ve piyasa araştırması"], constraints: "Resmî değerleme veya ekspertiz yetkisi iddia edilmez.", ...draft([office]) },
  { id: "finans-danismanligi", title: "Finans danışmanlığı", proposedScope: ["Finansal planlama", "İşletme finansı, finansman ve nakit akışı"], constraints: "Önerilen alt hizmetler şirket onayına bağlı.", ...draft([office]) },
  { id: "yatirim-danismanligi", title: "Yatırım danışmanlığı", proposedScope: ["Gayrimenkul kararları", "Arazi ve bölgesel piyasa incelemesi"], constraints: "SPK yetkisi veya getiri garantisi iddia edilmez.", ...draft([office]) },
  { id: "kurumsal-danismanlik", title: "Kurumsal danışmanlık", proposedScope: ["Şirket ve yönetim danışmanlığı", "Kooperatif ve dernek yönetimi"], constraints: "Kesin kapsam şirket onayına bağlı.", ...draft([office]) },
  { id: "sigorta", title: "Sigorta", proposedScope: ["Tarihsel iş birliği duyurusunun incelemesi"], constraints: "Aktif iş birliği ve acentelik teyit edilmelidir.", ...draft([announcement]) },
];

const certificates: Certificate[] = [
  { id: "tasinmaz-ticareti", title: "Taşınmaz Ticareti Yetki Belgesi", issuer: "Ticaret Bakanlığı", holder: null, certificateNumber: "5700120", verificationUrl: ttbs, issueDate: null, expiryDate: null, privateDocumentPath: null, approvedPublicImage: null, ...draft([office, listing], "source_supported") },
  { id: "mesleki-yeterlilik", title: "Mesleki yeterlilik belgesi adayı", issuer: null, holder: null, certificateNumber: null, verificationUrl: null, issueDate: null, expiryDate: null, privateDocumentPath: null, approvedPublicImage: null, ...draft([credentials]) },
];

const social: SocialProfile[] = [
  ["Instagram", instagram], ["LinkedIn", founderLink], ["Sahibinden", market], ["Hepsiemlak", office], ["Toprağım", top],
].map(([label, url]) => ({ label, url, owner: url === founderLink ? "founder" : "company", verification: draft([url]) }));

const sources: SourceReference[] = [
  { url: office, label: "Hepsiemlak ofis profili", access: "reviewed", note: "Merkez/Sinop, belge numarası, dil etiketleri ve bazı temsilci adları. Platform yaşı kuruluş yılı değildir." },
  { url: ttbs, label: "Bakanlık TTBS", access: "reviewed", note: "Sorgu ekranı görüldü. Belge geçerliliği sorgulanmadı." },
  ...[market, listing, top, secondary].map(url => ({ url, label: new URL(url).hostname, access: "unavailable" as const, note: "Bu incelemede sayfanın içeriği alınamadı." })),
  ...[instagram, founderLink, announcement, credentials].map(url => ({ url, label: new URL(url).hostname, access: "provided" as const, note: "Teslim edilen araştırma referansı. Bu turda içeriği doğrulanmadı." })),
];

const copy = {
  slogan: "Deneyimle Güven, Birlikte Değer.", hero: "Doğru Kararlar. Güvenli Adımlar.",
  alternativeHero: "Sinop’ta Gayrimenkul ve Danışmanlığa Yeni Bir Bakış.",
  heroDescription: "Bankacılık ve finans deneyimini Sinop’un yerel gayrimenkul dinamikleriyle birleştiren profesyonel danışmanlık yaklaşımı.",
  primaryAction: "Portföyü Keşfet", secondaryAction: "Danışmanlık Al", corporateHeading: "Gayrimenkulden Daha Fazlası.",
  founderHeading: "Deneyimin Güce Dönüştüğü Nokta.", regionsHeading: "Sinop’u Tanıyoruz.",
  portfolioHeading: "Gayrimenkulünüz İçin Doğru Adımı Birlikte Atalım.", insightsHeading: "Sinerji Insights",
  about: "Sinerji Group, bankacılık, finans yönetimi ve kurumsal danışmanlık alanlarında edinilen mesleki deneyimi gayrimenkul sektörünün ihtiyaçlarıyla bir araya getirmek amacıyla 2024 yılında Sinop’ta kurulmuştur.\n\nKurucusu Numan Ogün Öztürk’ün bankacılık ve şube yönetimi geçmişinden beslenen şirket, gayrimenkul, finans ve kurumsal danışmanlık alanlarında profesyonel bir hizmet yaklaşımı benimsemektedir.\n\nSinerji Group, Sinop’un yerel dinamiklerini ve müşterilerinin ihtiyaçlarını dikkate alarak bilgiye dayalı, şeffaf ve sürdürülebilir çözümler sunmayı amaçlamaktadır.\n\nŞirketin yaklaşımı, yalnızca bir işlem gerçekleştirmek değil; müşterilerinin karar alma süreçlerine değer katmak ve uzun vadeli güven ilişkileri oluşturmaktır.",
  ...draft([announcement, office]),
};

export const companyDrafts = {
  company_profile: { profile: companyDraft, social, sources },
  company_founder: founder,
  company_team: team,
  company_services: services,
  company_certificates: certificates,
  company_copy: copy,
  company_media: mediaInventory,
} as const;
