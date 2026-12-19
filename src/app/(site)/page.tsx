import Image from "next/image";
import { pageMetadata } from "@/lib/seo/metadata";
import { PageEntity } from "@/lib/seo/schema";
import { founderContent } from "@/features/team/founder-content";
import { corporatePrinciples } from "@/features/corporate/company-content";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/sections/section-heading";
import { PropertyIcon } from "@/components/ui/property-icon";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { PublicInquiryForm } from "@/features/crm/public-form";
import { publicPolicy } from "@/features/crm/public-policy";
import { ConsultationForm } from "@/features/home/consultation-form";
import { company } from "@/config/company";
import { SelectionsLinks } from "@/features/property/selections";
import { ListingCard } from "@/features/property/listing-card";
import { InsightCards } from "@/features/insights/pages";
import { insights } from "@/features/insights/repository";
import { districtOrder } from "@/features/insights/district-content";
import { districtNames } from "@/features/insights/model";
import { inceburunPhoto, photoLicense } from "@/features/home/editorial";
import { PropertySearch } from "@/features/home/property-search";
import { propertyRepository } from "@/features/property/repository";
import "@/features/property/property.css";

const description = "Sinop’ta gayrimenkul, finans, yatırım ve kurumsal danışmanlık konularını keşfedin. Bölge rehberlerine ve portföy aramasına göz atın.";

export const metadata = pageMetadata("Sinerji Group | Sinop Gayrimenkul ve Danışmanlık", description, "/");

const focusAreas = [
  ["gayrimenkul", "Gayrimenkul", "Alım, satım ve kiralama seçeneklerini konum, kullanım amacı ve bütçeye göre değerlendirin."],
  ["finans", "Finans", "Bütçenizi, öngörülen maliyetleri ve ödeme planınızı görüşmeye hazırlayın."],
  ["yatirim", "Yatırım", "Hedefinizi, zaman planınızı ve incelediğiniz seçenekleri netleştirin."],
  ["kurumsal", "Kurumsal danışmanlık", "İşletmenizin önceliklerini ve görüşmede ele alınacak başlıkları belirleyin."],
] as const;

const principleIcons = ["pin", "chat", "layers"] as const;

export default async function HomePage() {
  const [featured, policy, regions, articles] = await Promise.all([propertyRepository.featured(3), publicPolicy(), insights({kind:"regional_guide",districtOnly:true,limit:3}), insights({kind:"article",limit:3})]);

  return (
    <main id="main-content" className="home-page" tabIndex={-1}>
      <PageEntity path="/" name="Sinerji Group" />
      <section className="home-hero" aria-labelledby="home-title">
        <figure className="home-hero-image">
          <picture>
            <source media="(min-width: 64rem)" type="image/avif" sizes="100vw"
              srcSet="/media/sinop-inceburun-1440-v1.avif 1440w, /media/sinop-inceburun-1920-v1.avif 1920w" />
            <source media="(min-width: 64rem)" type="image/webp" sizes="100vw"
              srcSet="/media/sinop-inceburun-1440.webp 1440w, /media/sinop-inceburun-1920.webp 1920w" />
            <Image src="/media/sinop-inceburun-kapak.avif" alt="Sinop İnceburun Feneri ve Karadeniz kıyısının havadan görünümü"
              width={720} height={405} unoptimized loading="eager" fetchPriority="high" />
          </picture>
          <figcaption>
            İnceburun Feneri, Sinop
            <span className="home-hero-credit"> · <a href={inceburunPhoto.source}>{inceburunPhoto.author}</a> · <a href={photoLicense}>CC BY-SA 4.0</a> · Kadraj uyarlaması</span>
          </figcaption>
        </figure>
        <Container className="home-hero-inner">
          <p className="home-kicker">Sinop, Türkiye</p>
          <Heading id="home-title" as="h1" size="display">Sinop’ta gayrimenkul <span>ve danışmanlık</span></Heading>
          <Text>Satılık ve kiralık portföyü inceleyin. Gayrimenkul, finans ve yatırım konularında görüşme talep edin.</Text>
        </Container>
      </section>

      <div className="home-portfolio-surface">
        <Container>
        <section className="home-search-section" aria-labelledby="search-title">
          <div className="home-search-heading">
            <Heading id="search-title"><PropertyIcon name="home" />Gayrimenkul arayın</Heading>
            <Text>Satılık ve kiralık portföyümüzde size uygun gayrimenkulü bulun.</Text>
          </div>
          <PropertySearch />
        </section>

        <section className="home-section home-portfolio" id="portfoy" tabIndex={-1} aria-labelledby="portfolio-title">
          <div className="home-section-top">
            <SectionHeading id="portfolio-title" title="Öne çıkan gayrimenkuller" description="Sinop’ta satılık ve kiralık öne çıkan gayrimenkul fırsatları." />
            <div className="home-actions">
              {featured.length > 0 && <SelectionsLinks />}
              <ButtonLink href="/gayrimenkul" variant="text">Portföye git <span aria-hidden="true">↗</span></ButtonLink>
            </div>
          </div>
          {featured.length
            ? <div className="home-grid home-featured">{featured.map((property) => <ListingCard key={property.slug} property={property} featured sizes="(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw" />)}</div>
            : <p className="home-portfolio-note">Şu anda yayımlanmış ilan bulunmuyor.</p>}
        </section>
        </Container>
      </div>

      <Container>
        <section className="home-section home-about home-ruled" id="kurumsal" tabIndex={-1} aria-labelledby="about-title">
          <div className="home-about-copy">
            <p className="home-editorial-kicker">Kurumsal</p>
            <SectionHeading id="about-title" title="Sinerji Group hakkında"
              description="Sinop’ta gayrimenkul alım, satım ve kiralama süreçleri ile finansal planlama ve işletme yönetimi üzerine görüşmeler yürütüyoruz." />
            <div className="home-actions">
              <ButtonLink href="/kurumsal/hakkimizda" className="home-gold">Hakkımızda <span aria-hidden="true">→</span></ButtonLink>
              <ButtonLink href="/kurumsal/kadromuz" variant="text">Kadromuzu tanıyın <span aria-hidden="true">↗</span></ButtonLink>
            </div>
          </div>
          <div className="home-about-founder">
            <Image src={founderContent.portrait} alt="" width={204} height={192} unoptimized />
            <div>
              <p className="home-editorial-kicker">Kurucu</p>
              <Heading as="h3" size="title">{company.history.founder}</Heading>
              <Text>{founderContent.title}</Text>
              <Text>Bankacılık, finans yönetimi ve gayrimenkul alanlarındaki mesleki geçmişini Sinerji Group’taki çalışmalarına taşıyor.</Text>
              <ButtonLink href="/kurumsal/kurucumuz" variant="text">Kurucumuzun profili <span aria-hidden="true">↗</span></ButtonLink>
            </div>
          </div>
        </section>

        <section className="home-section home-service-section home-ruled" id="hizmetler" tabIndex={-1} aria-labelledby="services-title">
          <div className="home-section-top">
            <SectionHeading id="services-title" title="Görüşme konuları" />
            <ButtonLink href="/iletisim#iletisim-formu" variant="outline"><PropertyIcon name="calendar" /> Görüşme talep edin</ButtonLink>
          </div>
          <ul className="home-services">
            {focusAreas.map(([imageName, title, body]) => (
              <li key={title}>
                <Image src={`/media/hizmetler/${imageName}.webp`} alt="" width={900} height={400} unoptimized />
                <Heading as="h3" size="title">{title}</Heading>
                <Text>{body}</Text>
                <ButtonLink variant="text" href="/iletisim#iletisim-formu" aria-label={`${title} için görüşme talep edin`}>→</ButtonLink>
              </li>
            ))}
          </ul>
        </section>

        <section className="home-region-story" id="bolgeler" tabIndex={-1} aria-labelledby="regions-title">
          <div className="home-region-scenic">
            <div className="home-region-image" aria-hidden="true">
              <Image src="/media/sinop-bolgeler-selale.jpg" alt="" width={600} height={449} unoptimized />
            </div>
            <div className="home-region-intro">
              <p className="home-editorial-kicker">Bölgeler</p>
              <SectionHeading id="regions-title" title="Sinop’u keşfedin"
                description="Sinop’un ilçelerini tanıyın ve yayımlanmış bölge rehberlerini inceleyin." />
              <ButtonLink href="/bolgeler" className="home-gold">Bölge rehberleri <span aria-hidden="true">↗</span></ButtonLink>
            </div>
            <div className="home-region-index">
              <Heading as="h3" size="title">Sinop’un ilçeleri</Heading>
              <ul className="home-districts">
                {districtOrder.map(district => <li key={district}><PropertyIcon name="pin" /><a href={`/bolgeler/${district}`}>{districtNames[district]}</a></li>)}
              </ul>
            </div>
          </div>
          {regions.length > 0 && <div className="home-region-guides"><InsightCards items={regions} /></div>}
        </section>

        <section className="home-section home-principles-section" aria-labelledby="principles-title">
          <SectionHeading id="principles-title" title="Çalışma yaklaşımımız" />
          <ul className="home-principles">
            {corporatePrinciples.map(([title, body], index) => <li key={title}><span className="home-editorial-icon"><PropertyIcon name={principleIcons[index] ?? "layers"} /></span><div><Heading as="h3" size="title">{title}</Heading><Text>{body}</Text></div></li>)}
          </ul>
        </section>

      </Container>

      <section className="home-insights-banner" id="bilgi-merkezi" tabIndex={-1} aria-labelledby="insights-title">
        <Image src="/media/sinop-inceburun-1440-v1.avif" alt="" fill sizes="(min-width: 64rem) 65vw, 100vw" />
        <Container>
          <p className="home-editorial-kicker">Bilgi merkezi</p>
          <SectionHeading id="insights-title" title="Bilgi merkezi"
            description="Sinop’u tanıyın, bölge rehberlerini ve yayımlanan analizleri inceleyin." />
          <div className="home-actions">
            <ButtonLink href="/bolgeler" className="home-gold"><PropertyIcon name="book" /> Sinop bölge rehberleri</ButtonLink>
            <ButtonLink href="/bilgi-merkezi" variant="text">Sinerji Insights <span aria-hidden="true">↗</span></ButtonLink>
          </div>
        </Container>
      </section>
      {articles.length > 0 && <Container className="home-section"><InsightCards items={articles} /></Container>}

      <section className="home-owner" id="mulkunuz" tabIndex={-1} aria-labelledby="owner-title">
        <Container className="home-section home-owner-layout">
          <div className="home-owner-copy">
            <SectionHeading id="owner-title" title="Gayrimenkulünüzün değerini görüşelim"
              description="Satmayı veya kiraya vermeyi düşündüğünüz mülkün konumunu ve türünü paylaşarak başlayın." />
            <ButtonLink href="/portfoy-basvurusu" variant="text">Portföy başvurusunu inceleyin <span aria-hidden="true">↗</span></ButtonLink>
          </div>
          <div className="home-owner-panel">
            <div className="home-owner-panel-heading">
              <span className="home-editorial-icon"><PropertyIcon name="mail" /></span>
              <div>
                <Heading as="h3" size="title">{policy ? "Görüşme talebi" : "Görüşme mesajı hazırlayın"}</Heading>
                {!policy && <Text>Taslağı hazırladıktan sonra kopyalayıp Instagram’dan paylaşabilirsiniz.</Text>}
              </div>
            </div>
            {policy ? <PublicInquiryForm policy={policy} channel="owner" /> : <ConsultationForm editorial />}
          </div>
        </Container>
      </section>

    </main>
  );
}
