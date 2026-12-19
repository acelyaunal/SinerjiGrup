import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PropertyIcon } from "@/components/ui/property-icon";
import { SiteLink } from "@/components/ui/site-link";
import { Heading, Text } from "@/components/ui/typography";
import { company } from "@/config/company";
import { CorporateNavigation } from "./page-shell";
import "./about.css";

const path = "/kurumsal/hakkimizda";
const highlights = [
  ["calendar", String(company.history.year), "Kuruluş duyurusu"],
  ["layers", "Çok disiplinli", "danışmanlık yaklaşımı"],
  ["pin", "Sinop merkezli", "yerel bilgi"],
  ["trend", "Uzun vadeli", "karar yaklaşımı"],
] as const;

export function AboutPage({ story }: { story: string }) {
  return <main id="main-content" tabIndex={-1} className="corporate about-page">
    <PageHero image="architecture" className="about-hero">
      <Container>
        <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, { href: "/kurumsal", label: "Kurumsal" }]} current="Hakkımızda" path={path} />
        <div className="about-hero-copy">
          <Heading as="h1" size="display">Hakkımızda</Heading>
          <Text>Sinop’ta gayrimenkul ve finans konularında danışmanlık görüşmeleri yürütüyoruz.</Text>
        </div>
      </Container>
    </PageHero>

    <Container className="about-body">
      <CorporateNavigation path={path} />
      <div className="about-layout">
        <section className="about-story" aria-labelledby="kurulus-hikayesi">
          <Heading id="kurulus-hikayesi">Kuruluş hikâyesi</Heading>
          <Text>{story}</Text>
          <Text>Gayrimenkul alım, satım ve kiralama seçeneklerini Sinop’un yerel koşullarıyla birlikte ele alıyoruz. Görüşmelerde bütçeyi, kullanım amacını ve sonraki adımları açıkça değerlendiriyoruz.</Text>
          {company.professionalExperience && <Text>{company.professionalExperience.value}</Text>}
          {(company.legalName || company.registration) && <dl className="corporate-contact">
            {company.legalName && <><dt>Ticari unvan</dt><dd>{company.legalName.value}</dd></>}
            {company.registration && <><dt>Şirket kaydı</dt><dd>{company.registration.value}</dd></>}
          </dl>}
          <ul className="about-highlights" aria-label="Öne çıkan bilgiler">
            {highlights.map(([icon, title, detail]) => <li key={title}>
              <PropertyIcon name={icon} />
              <span><strong>{title}</strong><small>{detail}</small></span>
            </li>)}
          </ul>
        </section>

        <aside className="about-founder" aria-labelledby="hakkimizda-kurucu">
          <Heading id="hakkimizda-kurucu" size="title">Kurucumuz</Heading>
          <Text>{company.history.founder}</Text>
          <ul>
            <li><SiteLink href="/kurumsal/kurucumuz"><PropertyIcon name="team" />Kurucu profilini inceleyin<span aria-hidden="true">↗</span></SiteLink></li>
            <li><SiteLink href={company.history.href}><PropertyIcon name="book" />Kuruluş duyurusu · LinkedIn<span aria-hidden="true">↗</span></SiteLink></li>
          </ul>
        </aside>
      </div>
    </Container>
  </main>;
}
