import { isProtectedPreview } from "@/lib/seo/policy";
import { SiteEntities } from "@/lib/seo/schema";
import { Suspense, type ReactNode } from "react";
import { visibleServices } from "@/features/corporate/services";
import { company } from "@/config/company";
import { companyPhones } from "@/lib/company-contact";
import { privacyPages } from "@/config/privacy";
import { SiteLink } from "@/components/ui/site-link";
import { Footer, FooterContact } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { Header } from "@/components/layout/header";
import { CompanyTopBar, TopBar } from "@/components/layout/top-bar";
import "@/styles/design-system.css";
import "@/features/home/home.css";

const navigation = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/gayrimenkul", label: "Gayrimenkul" },
  { href: "/hizmetler", label: "Hizmetler" },
  { href: "/bolgeler", label: "Bölgeler" },
  { href: "/bilgi-merkezi", label: "Bilgi Merkezi" },
  { href: "/kurumsal", label: "Kurumsal" },
  { href: "/iletisim", label: "İletişim" },
];

const footerColumns = [
  [{ title: "Gayrimenkul", links: [
    { href: "/gayrimenkul/satilik", label: "Satılık gayrimenkuller" },
    { href: "/gayrimenkul/kiralik", label: "Kiralık gayrimenkuller" },
    { href: "/gayrimenkul/arsa-arazi", label: "Arsa ve arazi" },
    { href: "/gayrimenkul", label: "Tüm portföy" },
  ] }],
  [
    { title: "Hizmetler", links: [
      { href: "/hizmetler", label: "Görüşme konuları" },
      ...visibleServices(false).map(service => ({ href: `/hizmetler/${service.slug}`, label: service.name })),
      { href: "/portfoy-basvurusu", label: "Portföy başvurusu" },
    ] },
    { title: "Kurumsal", links: [
      { href: "/kurumsal/hakkimizda", label: "Hakkımızda" },
      { href: "/kurumsal/degerlerimiz", label: "Kurumsal değerlerimiz" },
      { href: "/kurumsal/kadromuz", label: "Kadromuz" },
    ] },
  ],
  [
    { title: "Bilgi Merkezi", links: [
      { href: "/bilgi-merkezi", label: "Sinerji Insights" },
    ] },
    { title: "Bölgeler", links: [
      { href: "/bolgeler/merkez", label: "Sinop Merkez" },
      { href: "/bolgeler#ilceler", label: "Tüm ilçe rehberleri" },
    ] },
    { title: "İletişim", links: [
      { href: "/iletisim", label: "Bize ulaşın" },
    ] },
  ],
];

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sg-theme home-site">
      <a className="sg-skip sg-site-skip" href="#main-content">Ana içeriğe geç</a>
      <SiteEntities />
      {isProtectedPreview() && <div className="sg-container" role="note">Önizleme · Sentetik test ortamı</div>}
      <Suspense fallback={<TopBar phones={companyPhones()} email={company.email?.value} />}><CompanyTopBar /></Suspense>
      <Header sticky skipTo={false} brandHref="/" items={navigation} action={{ href: "/iletisim#iletisim-formu", label: "Danışmanlık Al" }} />
      {children}
      <Footer contactCta brandHref="/" columns={footerColumns} utility={
        <><SiteLink href="/site-bilgileri">Site bilgileri</SiteLink>
          {Object.entries(privacyPages).map(([slug, page]) =>
            <SiteLink key={slug} href={`/gizlilik/${slug}`}>{page.title}</SiteLink>)}</>
      }>
        <p className="sg-footer-summary">Sinerji Group, Sinop’ta gayrimenkul alım, satım ve kiralama süreçleri ile danışmanlık konularında görüşmeler yürütür.</p>
        <Suspense fallback={null}><FooterContact /></Suspense>
      </Footer>
      <WhatsAppButton />
    </div>
  );
}
