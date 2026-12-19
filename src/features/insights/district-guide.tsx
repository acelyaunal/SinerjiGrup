import Image from "next/image";
import { NeighborhoodLinks } from "./neighborhood-links";
import type { ReactNode } from "react";
import { PropertyIcon } from "@/components/ui/property-icon";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { entityUrl, JsonLd } from "@/lib/seo/schema";
import { Heading, Text } from "@/components/ui/typography";
import { ListingCard } from "@/features/property/listing-card";
import { formatPrice } from "@/features/property/model";
import { propertyRepository } from "@/features/property/repository";
import { parseCriteria } from "@/features/property/search";
import { districtOrder, districtProfiles, type DistrictSlug } from "./district-content";
import { districtHistory } from "./district-history";
import { districtFlavorMedia, districtMedia, districtPlaceMedia, type DistrictMedia } from "./district-media";
import { districtNames } from "./model";

import { districtResearch } from "./district-research";
export type { DistrictSlug } from "./district-content";

export function isDistrictSlug(value: string): value is DistrictSlug {
  return districtOrder.some(slug => slug === value);
}

function DistrictPhotoCredit({ media }: { media: DistrictMedia }) {
  return <><a href={media.source}>{media.author}</a> · <a href={media.license}>{media.licenseLabel}</a> · Boyut ve kadraj uyarlaması</>;
}

type Research = ReturnType<typeof districtResearch>;

function PlaceCard({ place }: { place: Research["places"][number] }) {
  const photo = districtPlaceMedia[place.name];
  return <article className="district-guide-card district-place-card">
    {photo ? <figure className="district-guide-media">
      <div className="district-directory-photo">
        <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 80rem) 30vw, (min-width: 48rem) 50vw, 92vw" />
      </div>
      <figcaption><DistrictPhotoCredit media={photo} /></figcaption>
    </figure> : <span className="district-guide-icon"><PropertyIcon name="pin" /></span>}
    <Heading as="h3" size="title">{place.name}</Heading>
    <Text>{place.description}</Text>
    <a href={place.source} aria-label={`${place.name} hakkında turizm kaynağı`}>Turizm kaynağı ↗</a>
  </article>;
}

function CuisineCard({ food }: { food: Research["cuisine"][number] }) {
  const photo = districtFlavorMedia[food.name];
  return <li className="district-cuisine-entry">
    {photo && <figure className="district-guide-media">
      <Image className="district-flavor-photo" src={photo.src} alt={photo.alt} width={180} height={120} />
      <figcaption><DistrictPhotoCredit media={photo} /></figcaption>
    </figure>}
    <div>
      <p className="district-cuisine-scope">{food.scope}</p>
      <Heading as="h4" size="title">{food.name}</Heading>
      <Text>{food.details}</Text>
      <ul className="district-source district-history-sources">
        {food.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
      </ul>
    </div>
  </li>;
}

function DistrictCuisine({ title, foods }: { title: string; foods: Research["cuisine"] }) {
  if (!foods.length) return null;
  return <div className="insight-stack">
    <Heading as="h3" size="title">{title}</Heading>
    <ul className="district-cuisine-list">{foods.map(food => <CuisineCard key={food.id} food={food} />)}</ul>
  </div>;
}

async function DistrictListingSection({ district }: { district: DistrictSlug }) {
  const ilce = district === "merkez" ? "Merkez" : districtNames[district];
  const listings = parseCriteria({ ilce });
  const rentals = parseCriteria({ ilce, islem: "Kiralık", tur: "Konut" });
  if (!listings.success || !rentals.success) return null;

  const [portfolio, rentalPage] = await Promise.all([
    propertyRepository.search(listings.data),
    propertyRepository.search(rentals.data),
  ]);
  const sample = rentalPage.items.filter(property =>
    property.origin === "verified" && property.status === "published" &&
    property.kind === "residential" && property.deal === "Kiralık");
  const average = sample.length >= 3
    ? sample.reduce((total, property) => total + property.price, 0) / sample.length
    : undefined;
  const visible = portfolio.items.filter(property => property.origin === "verified" && property.status === "published");

  return <>
    <section id="kiralar" className="insight-stack district-guide-section">
      <Heading size="title">Konut kiraları</Heading>
      {average === undefined
        ? <div className="district-rent-note"><PropertyIcon name="home" /><Text>Ortalama hesaplamak için en az üç yayımlanmış kiralık konut ilanı gerekir. Bu ilçede yeterli veri bulunmuyor.</Text></div>
        : <>
          <p className="district-guide-price"><strong>{formatPrice.format(average)}</strong> / ay</p>
          <Text>Portföyümüzdeki {sample.length} güncel ilanın ortalama talep bedeli. Hesaplama, ilçedeki en yeni altı kiralık konut kaydı içinden aktif ilanları kullanır. Tutar ilçe geneli ortalamasını veya gerçekleşen kiraları temsil etmez.</Text>
        </>}
    </section>
    <section id="yerel-portfoy" className="insight-stack district-guide-section">
      <Heading size="title">{districtNames[district]} portföyü</Heading>
      {visible.length
        ? <div className="property-result-grid">{visible.map(property => <ListingCard key={property.slug} property={property} catalog />)}</div>
        : <Text>Bu ilçede şu anda yayımlanmış ilan bulunmuyor.</Text>}
      <div className="home-actions">
        <ButtonLink href={visible.length ? `/gayrimenkul?${new URLSearchParams({ ilce })}#sonuclar` : "/gayrimenkul"}
          rel={visible.length ? "nofollow" : undefined}>
          {visible.length ? "İlçedeki tüm ilanları inceleyin" : "Tüm portföyü inceleyin"} <span aria-hidden="true">→</span>
        </ButtonLink>
      </div>
    </section>
  </>;
}

const verifiedAttractions: Partial<Record<DistrictSlug, readonly string[]>> = {
  merkez: ["Hamsilos Tabiat Parkı", "İnceburun Feneri"],
  ayancik: ["İnaltı Mağarası"],
  boyabat: ["Boyabat Kalesi"],
  dikmen: ["Saray Camii"],
  duragan: ["Durakhan Kervansarayı"],
  erfelek: ["Tatlıca Şelaleleri Tabiat Parkı"],
  gerze: ["Çeçe Sultan Türbesi"],
  sarayduzu: ["Cuma Köyü Camii"],
  turkeli: ["Kurugöl Yaylası"],
};

const guideSections = [
  ["genel-bakis", "Genel bakış", "pin"],
  ["tarihce", "Tarihçe", "book"],
  ["gezilecek-yerler", "Gezilecek yerler", "pin"],
  ["yoresel-lezzetler", "Yöresel lezzetler", "book"],
  ["ilcede-yasam", "Yaşam ve ulaşım", "home"],
  ["gayrimenkul-kontrolu", "Gayrimenkul kontrolü", "building"],
  ["kiralar", "Konut kiraları", "building"],
  ["yerel-portfoy", "İlanlar", "layers"],
] as const;

const visitChecks = [
  "Tapu bilgilerini, parsel sınırını ve varsa hisse veya şerhleri ilgili resmî kayıttan teyit edin.",
  "Planlanan kullanım için güncel imar ve koruma koşullarını yetkili kurumdan öğrenin.",
  "Yolu, suyu, elektriği ve interneti taşınmaz bazında kontrol edin. Araziye göre taşkın, heyelan veya kıyı koşullarını ayrıca araştırın.",
  "Emsalleri konum, alan ve yapı durumuna göre karşılaştırın. İlan bedellerini gerçekleşen işlemlerden ayrı değerlendirin.",
];

function DistrictTabBar() {
  return <nav className="district-guide-nav" aria-label="Rehber bölümleri">
    {guideSections.map(([id, label, icon]) => <a key={id} href={`#${id}`}><PropertyIcon name={icon} />{label}</a>)}
  </nav>;
}

export function DistrictGuide({ district, children }: { district: DistrictSlug; children?: ReactNode }) {
  const name = districtNames[district];
  const [, , description, source] = districtProfiles.find(row => row[0] === district)!;
  const media = districtMedia[district];
  const history = districtHistory[district];
  const research = districtResearch(district);
  const path = `/bolgeler/${district}`;
  const url = entityUrl(path);
  const attractions = research.places.filter(place => verifiedAttractions[district]?.includes(place.name));

  return <main id="main-content" tabIndex={-1} className="insight-page district-detail">
    <PageHero className="district-detail-hero">
      <figure className="district-detail-cover">
        <Image src={media.src} alt={media.alt} fill sizes="(min-width: 48rem) 74vw, 100vw" loading="eager" fetchPriority="high" />
        <figcaption><DistrictPhotoCredit media={media} /></figcaption>
      </figure>
      <Container>
        <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, { href: "/bolgeler", label: "Bölgeler" }]}
          current={name} path={path} showNavigation />
        <Heading as="h1" size="display">{name}</Heading>
        <Text>{research.intro}</Text>
      </Container>
    </PageHero>
    {url && <JsonLd data={[
      { "@type": "Place", "@id": url + "#ilce", name, description: research.intro, url,
        containedInPlace: { "@type": "AdministrativeArea", name: "Sinop" } },
      ...attractions.map(place => ({
        "@type": "TouristAttraction",
        name: place.name,
        containedInPlace: { "@id": url + "#ilce" },
      })),
    ]} />}
    <Container className="district-detail-content">
      <DistrictTabBar />
      <section id="genel-bakis" className="insight-stack district-guide-section">
        <Heading size="title">Genel bakış</Heading>
        <Text className="district-editorial-lead">{research.title}</Text>
        <Text>{research.lifestyle}</Text>
        <p className="district-source"><a href={`https://sinop.ktb.gov.tr/${source}.html`}>Resmî ilçe bilgileri ↗</a></p>
      </section>
      <section id="tarihce" className="insight-stack district-guide-section district-history">
        <Heading size="title">Tarihçe</Heading>
        <ol className="district-history-list">
          {[...research.history, ...history.paragraphs].map(paragraph => <li key={paragraph}><Text>{paragraph}</Text></li>)}
        </ol>
        <ul className="district-source district-history-sources" aria-label="Tarihçe kaynakları">
          {history.sources.map(source => <li key={source.href}><a href={source.href}>{source.label}</a></li>)}
        </ul>
      </section>
      <section id="gezilecek-yerler" className="insight-stack district-guide-section">
        <Heading size="title">Gezilecek yerler</Heading>
        <Text>Doğal güzellikler ve tarihî yapılar. Ziyaret koşullarını yola çıkmadan önce ilgili kaynaktan kontrol edin.</Text>
        <div className="district-guide-grid">{research.places.map(place => <PlaceCard key={place.name} place={place} />)}</div>
      </section>
      <section id="yoresel-lezzetler" className="insight-stack district-guide-section district-history">
        <Heading size="title">Yöresel lezzetler</Heading>
        <DistrictCuisine title="İlçeye özgü lezzetler" foods={research.cuisine.filter(food => food.local)} />
        <DistrictCuisine title="Sinop mutfağından" foods={research.cuisine.filter(food => !food.local)} />
      </section>
      <div className="district-detail-pair">
        <section id="ilcede-yasam" className="insight-stack district-guide-section">
          <Heading size="title">Yaşam ve ulaşım</Heading>
          <Text>{description}</Text>
          <p className="district-source"><a href={`https://sinop.ktb.gov.tr/${source}.html`}>İlçenin konumu ve ulaşım bilgileri ↗</a></p>
        </section>
        <section id="gayrimenkul-kontrolu" className="insight-stack district-guide-section">
          <Heading size="title">Gayrimenkul kontrolü</Heading>
          <Text>{research.property_research}</Text>
          <ul className="district-property-checks">{visitChecks.map(check => <li key={check}>{check}</li>)}</ul>
        </section>
      </div>
      <DistrictListingSection district={district} />
      {district === "merkez" && <NeighborhoodLinks />}
      <details className="district-media-credits">
        <summary>Rehber kaynakları ve görsel atıfları</summary>
        <ul className="district-source">
          {research.source_urls.map(href => <li key={href}><a href={href}>{href.replace(/^https:\/\/(www\.)?/, "")}</a></li>)}
          <li>Kapak fotoğrafı · <DistrictPhotoCredit media={media} /></li>
        </ul>
      </details>
      <ButtonLink href="/bolgeler#ilceler" variant="text">Tüm ilçe rehberleri</ButtonLink>
    </Container>
    {children}
  </main>;
}
