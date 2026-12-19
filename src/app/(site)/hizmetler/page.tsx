import { PageHero } from "@/components/layout/page-hero";
import { pageMetadata } from "@/lib/seo/metadata";
import { ServiceCard } from "@/components/sections/service-card";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PropertyIcon } from "@/components/ui/property-icon";
import "@/features/corporate/corporate.css";
import { visibleServices } from "@/features/corporate/services";

export const metadata = pageMetadata("Sinop Gayrimenkul ve Danışmanlık Hizmetleri", "Sinop’ta gayrimenkul alımı, satışı ve kiralama, bütçe planlaması, yatırım ve kurumsal danışmanlık için görüşme konularını inceleyin.", "/hizmetler");

const topics = [
  { icon: "home", title: "Gayrimenkul", description: "Alım, satım ve kiralama ihtiyaçlarınızı, aradığınız konumu ve portföy seçeneklerini görüşün.", href: "/gayrimenkul", linkLabel: "Portföyü inceleyin" },
  { icon: "coins", title: "Finansal planlama", description: "Bütçe, ödeme takvimi ve nakit akışıyla ilgili sorularınızı ilk görüşmede ele alın.", href: "/iletisim#iletisim-formu", linkLabel: "Finansal planlamayı görüşün" },
  { icon: "trend", title: "Gayrimenkul yatırımı", description: "Değerlendirdiğiniz taşınmazları, kullanım hedefinizi ve araştırmanız gereken koşulları paylaşın.", href: "/iletisim#iletisim-formu", linkLabel: "Gayrimenkul yatırımını görüşün" },
  { icon: "team", title: "Yönetim ve organizasyon", description: "İşletmenizin önceliklerini, görev dağılımını ve iyileştirmek istediğiniz süreçleri görüşün.", href: "/iletisim#iletisim-formu", linkLabel: "İşletme ihtiyaçlarını görüşün" },
] as const;

const processSteps = [
  ["İhtiyaç analizi", "Hedeflerinizi ve beklentilerinizi dinleriz."],
  ["Seçeneklerin sunumu", "İhtiyacınıza uygun gayrimenkul veya çözüm seçeneklerini paylaşırız."],
  ["Değerlendirme", "Seçenekleri birlikte inceler, artı ve eksilerini değerlendiririz."],
  ["Sonuç ve takip", "Sonraki adımları ve takip gerektiren konuları birlikte belirleriz."],
] as const;

export default function ServicesPage() {
  const approved = visibleServices(false);

  return <main id="main-content" tabIndex={-1} className="corporate services-page">
    <PageHero image="architecture">
      <Container>
        <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }]} current="Hizmetler" path="/hizmetler" />
        <Heading as="h1" size="display">Hizmetler</Heading>
        <Text>Gayrimenkul ve iş ihtiyaçlarınız için görüşebileceğimiz konuları keşfedin.</Text>
      </Container>
    </PageHero>
    <Container className="services-content">
      <section className="corporate-card-section" aria-labelledby="gorusme-konulari">
        <div className="services-section-heading">
          <Heading id="gorusme-konulari">Görüşme konuları</Heading>
          <ButtonLink href={approved.length ? "#hizmet-listesi" : "/iletisim#iletisim-formu"} variant="text">
            {approved.length ? "Tüm hizmetleri incele" : "Görüşme talep edin"} <span aria-hidden="true">↗</span>
          </ButtonLink>
        </div>
        <div className="corporate-service-cards services-topic-grid">
          {topics.map(({ icon, ...topic }) => <ServiceCard key={topic.title} {...topic} icon={<PropertyIcon name={icon} />} />)}
        </div>
      </section>
      <section className="services-process" aria-labelledby="calisma-sureci">
        <div>
          <Heading id="calisma-sureci">Çalışma sürecimiz</Heading>
          <Text>İhtiyacınızı anlayıp sonraki adımları birlikte planlıyoruz.</Text>
        </div>
        <ol>
          {processSteps.map(([title, description], index) => <li key={title}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <Heading as="h3" size="title">{title}</Heading>
            <Text>{description}</Text>
          </li>)}
        </ol>
      </section>
      {approved.length > 0 && <section id="hizmet-listesi" className="corporate-card-section" aria-labelledby="yayindaki-hizmetler">
        <Heading id="yayindaki-hizmetler">Hizmetlerimiz</Heading>
        <div className="corporate-service-cards services-topic-grid">
          {approved.map((service) => <ServiceCard key={service.slug} title={service.name}
            description={service.intro} href={`/hizmetler/${service.slug}`} linkLabel="Hizmeti inceleyin" />)}
        </div>
      </section>}
    </Container>
  </main>;
}
