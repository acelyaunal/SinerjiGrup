import { listingSummary, listingTitle } from "@/features/property/seo";
import { PageHero } from "@/components/layout/page-hero";
import Image from "next/image";
import { ContactIcon } from "@/components/layout/contact-icon";
import { PropertyIcon } from "@/components/ui/property-icon";
import { founderContent } from "@/features/team/founder-content";
import { inceburunPhoto, photoLicense } from "@/features/home/editorial";
import type { Metadata } from "next";
import { PropertyPhoto } from "@/components/property/property-photo";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { displayCompanyPhone, publicCompanyContact } from "@/lib/company-contact";
import { company } from "@/config/company";
import { Gallery } from "@/features/property/gallery";
import { ListingCard } from "@/features/property/listing-card";
import { formatPrice, propertyLocation, propertyPath, propertySpecs, publicStatuses } from "@/features/property/model";
import { propertyRepository } from "@/features/property/repository";
import { PropertyActions, SelectionsLinks, ShareProperty } from "@/features/property/selections";
import { pageMetadata } from "@/lib/seo/metadata";
import { editorialSeo } from "@/lib/seo/repository";
import { entityUrl, JsonLd } from "@/lib/seo/schema";
import { insights } from "@/features/insights/repository";
import { districtNames } from "@/features/insights/model";
import "@/features/property/property.css";

type Props = { params: Promise<{ slug: string }> };

async function resolve({ params }: Props) {
  const property = await propertyRepository.bySlug((await params).slug);
  if (!property) notFound();
  return property;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const property = await resolve(props);
  const preview = property.origin !== "verified";
  const path = propertyPath(property.slug);
  const override = preview ? undefined : await editorialSeo(path);
  return pageMetadata(preview ? `Taslak · ${listingTitle(property)}` : override?.title?.trim() || listingTitle(property),
    override?.description?.trim() || listingSummary(property.description), path, {
      index: !preview && (property.status === "published" || property.status === "reserved"),
      follow: !preview,
      image: !preview && property.images[0] ? { url: property.images[0].src, alt: property.images[0].alt } : undefined,
    });
}

export default async function PropertyPage(props: Props) {
  const property = await resolve(props);

  const preview = property.origin !== "verified";
  const consultant = property.consultant;
  const available = property.status === "published" || property.status === "reserved";
  const path = propertyPath(property.slug);
  const url = entityUrl(path);
  const district = property.district === "Merkez" ? "merkez"
    : Object.entries(districtNames).find(([, name]) => name === property.district)?.[0];
  const [related, override, regions, contact] = await Promise.all([
    propertyRepository.related(property, 3), preview ? undefined : editorialSeo(path),
    !preview && district ? insights({ kind: "regional_guide", district, districtOnly: true, limit: 1 }) : [],
    publicCompanyContact(),
  ]);
  const date = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" });
  const residenceType = property.kind === "residential"
    ? property.category === "Daire" ? "Apartment" : "SingleFamilyResidence"
    : "Place";
  const officePhone = contact?.phone ?? company.telephone?.value;
  const officeEmail = contact?.email ?? company.email?.value;
  const phone = available && !preview ? consultant?.businessPhone ?? officePhone : officePhone;
  const showLocation = property.showDistrictMap || property.origin === "intake";
  const hasBrochure = !preview;
  const profilePhone = consultant && !preview ? consultant.businessPhone : officePhone;
  const founderIsConsultant = consultant?.name === company.history.founder;
  const whatsapp = available && !preview && (consultant?.businessWhatsApp ?? company.whatsapp?.value);
  const requestHref = (mode: string) => "/danismanlik-talebi?" + new URLSearchParams({ ilan: property.slug, amac: mode });
  const districtMap = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${property.district}, Sinop`);

  const specs = propertySpecs(property);
  const highlights = [
    { label: "Kategori", icon: property.kind === "land" ? "land" : "home" },
    { label: "Oda sayısı", icon: "building" },
    { label: property.kind === "land" ? "Alan" : "Brüt alan", icon: "scale" },
    { label: property.kind === "land" ? "İmar durumu" : "Bina yaşı", icon: "calendar" },
    { label: "Bulunduğu kat", icon: "layers" },
  ] as const;
  const detailLinks = [
    ["ilan-detaylari", "İlan detayları"],
    ["ozellikler", "Özellikler"],
    ...(showLocation ? [["konum", "Konum"]] : []),
    ["teknik-bilgiler", property.kind === "land" ? "Arazi bilgileri" : "Bina bilgileri"],
    ["belgeler", "Belgeler"],
    ...(property.video ? [["ilan-videosu", "Video"]] : []),
  ];

  return <main id="main-content" tabIndex={-1} className="property-discovery property-detail">
    {url && !preview && available && <JsonLd data={{
      "@type": "RealEstateListing", "@id": url + "#webpage", url, name: property.title, description: property.description,
      identifier: property.reference, inLanguage: "tr", datePosted: property.listedAt, dateModified: override?.updatedAt,
      breadcrumb: { "@id": url + "#breadcrumbs" }, image: property.images.map(image => entityUrl(image.src)),
      offers: { "@type": "Offer", price: property.price, priceCurrency: "TRY", url,
        businessFunction: property.deal === "Kiralık" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
        ...(property.deal === "Kiralık" && { priceSpecification: { "@type": "UnitPriceSpecification", price: property.price, priceCurrency: "TRY", unitCode: "MON" } }),
        itemOffered: { "@type": residenceType, name: property.title,
          address: { "@type": "PostalAddress", addressCountry: "TR", addressRegion: "Sinop", addressLocality: property.district },
          ...(property.kind === "residential" && { floorSize: { "@type": "QuantitativeValue", value: property.grossArea, unitCode: "MTK" } }) } },
    }} />}
    <PageHero className="property-intro">
      <Image src="/media/sinop-inceburun-1920-v1.avif" alt="" fill loading="eager" quality={85} sizes="(min-width: 48rem) 60vw, 100vw" className="property-banner-image" />
      <Container>
      <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, { href: "/gayrimenkul", label: "Gayrimenkul" }, { href: property.deal === "Kiralık" ? "/gayrimenkul/kiralik" : "/gayrimenkul/satilik", label: `${property.deal} ${property.category}` }]} current={property.title} path={preview ? undefined : path} />
      <div className="home-actions"><Badge tone="accent">{property.deal}</Badge>{preview && <Badge>Yayınlanmamış taslak</Badge>}
        {!preview && property.status !== "published" && <Badge>{publicStatuses[property.status as keyof typeof publicStatuses]}</Badge>}</div>
      <Heading as="h1" size="display">{property.title}</Heading><Text className="property-banner-location"><ContactIcon name="location" />{propertyLocation(property)}</Text>
      <p className="property-banner-credit"><a href={inceburunPhoto.source}>{inceburunPhoto.author}</a> · <a href={photoLicense}>CC BY-SA 4.0</a> · Kadraj uyarlaması</p>
    </Container></PageHero>
    <Container className="property-results">
      <div className="property-detail-layout">
        <div className="property-detail-gallery">
          <Gallery images={property.images} title={property.title} />
          <dl className="property-highlights">
            {highlights.filter(({ label }) => property.kind === "residential" || !["Oda sayısı", "Bulunduğu kat"].includes(label)).map(({ label, icon }) => {
              const value = specs.find(([key]) => key === label)?.[1];
              return <div key={label}><PropertyIcon name={icon} /><dt>{label}</dt><dd>{value ?? "Belirtilmedi"}</dd></div>;
            })}
          </dl>
        </div>
        <div className="property-detail-main">
          <nav className="property-section-links" aria-label="İlan bölümleri">
            {detailLinks.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <section id="ilan-detaylari" className="property-detail-section"><Heading size="title">Gayrimenkul hakkında</Heading><Text>{property.description}</Text></section>
          <section id="ozellikler" className="property-detail-section"><Heading size="title">Özellikler</Heading>
            {property.features.length > 0 ? <ul className="property-feature-list">{property.features.map(value => <li key={value}>{value}</li>)}</ul>
              : <Text>Bu ilan için ek özellik bilgisi paylaşılmamış.</Text>}
          </section>
          <section id="teknik-bilgiler" className="property-detail-section"><Heading size="title">{property.kind === "land" ? "Arazi bilgileri" : "Bina bilgileri"}</Heading>
            <dl className="property-specs">{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </section>
          <section id="belgeler" className="property-detail-section"><Heading size="title">Belgeler</Heading>
            {hasBrochure && <a className="sg-button property-document-link" data-variant="outline" href={`${path}/brosur`}>PDF broşürü indir</a>}
            {!hasBrochure && !property.floorPlan && <Text>Bu ilan için paylaşıma açık belge bulunmuyor.</Text>}
            {property.floorPlan && <>
              <Heading as="h3" size="title">Kat planı</Heading>
            <div className="property-main-photo"><PropertyPhoto src={property.floorPlan.src} alt={property.floorPlan.alt} fill sizes="(min-width: 60rem) 65vw, 100vw" className="property-plan" /></div>
            {property.floorPlan.caption && <Text>{property.floorPlan.caption}</Text>}
            </>}
          </section>
          {property.video && <section id="ilan-videosu" className="property-detail-section"><Heading size="title">Video</Heading>
            <video className="property-video" controls preload="none" src={property.video.src}>{property.video.captions && <track src={property.video.captions} kind="captions" srcLang="tr" label="Türkçe" />}</video>
          </section>}
        </div>
        <aside className="property-detail-sidebar" aria-label="İlan özeti ve iletişim">
          <section className="property-contact">
            <Heading size="title" className="property-summary-heading">İlan özeti</Heading>
            <p className="property-price">{formatPrice.format(property.price)}
              {property.deal === "Kiralık" && !preview && <small> / ay</small>}
            </p>
            <dl className="property-summary-meta">
              <div><dt><PropertyIcon name="calendar" />{preview ? "Kaynak ilan tarihi" : "Yayın tarihi"}</dt><dd><time dateTime={property.listedAt}>{date.format(new Date(property.listedAt))}</time></dd></div>
              <div><dt><span aria-hidden="true">#</span>İlan No</dt><dd>{property.reference || "Belirtilmedi"}</dd></div>
              {preview && consultant && <div><dt>İlandaki danışman</dt><dd>{consultant.name}</dd></div>}
              {override && <div><dt>Güncelleme</dt><dd><time dateTime={override.updatedAt}>{date.format(new Date(override.updatedAt))}</time></dd></div>}
            </dl>
            <div className="property-contact-links">
              {phone && <ButtonLink href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="property-contact-primary"><ContactIcon name="phone" /> Hemen ara</ButtonLink>}
              <ButtonLink href={available ? requestHref("randevu") : "/iletisim#iletisim-formu"} variant="outline"><PropertyIcon name="calendar" /> Görüşme talep et</ButtonLink>
            </div>
            <div className="property-detail-actions">
              <PropertyActions slug={property.slug} title={property.title} />
              <details className="property-extra-actions">
                <summary>Diğer işlemler</summary>
                <SelectionsLinks />
                {available && <div className="home-actions">
                  <ButtonLink href={requestHref("bilgi")} variant="text">Bilgi iste</ButtonLink>
                  {whatsapp && <ButtonLink href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`${property.reference} referanslı ilan hakkında bilgi almak istiyorum.`)}`} variant="text">WhatsApp’tan yaz</ButtonLink>}
                </div>}
                {!preview && <ShareProperty title={property.title} />}
              </details>
            </div>
          </section>
          <section className="property-sidebar-card property-consultant-card" aria-label={consultant && !preview ? "Sorumlu danışman" : "Ofis iletişimi"}>
            {(!consultant || preview || founderIsConsultant) && <Image src={founderContent.portrait} alt="" width={96} height={96} />}
            <div>
              <Heading size="title">{consultant && !preview ? consultant.name : company.history.founder}</Heading>
              <Text>{consultant && !preview && !founderIsConsultant ? "Sorumlu danışman" : `${founderContent.title} · Ofis iletişimi`}</Text>
              {profilePhone && <a href={`tel:${profilePhone}`}>
                <ContactIcon name="phone" />{displayCompanyPhone(profilePhone)}
              </a>}
              {officeEmail && (!consultant || preview || founderIsConsultant) && <a href={`mailto:${officeEmail}`}><ContactIcon name="email" />{officeEmail}</a>}
            </div>
          </section>
          {showLocation && <section id="konum" className="property-sidebar-card property-location-card">
            <Heading size="title">Konum</Heading>
            <div className="property-location-inner">
              <a href={districtMap} className="property-district-tile" aria-label={`${property.district}, Sinop ilçe haritası`}>
                <ContactIcon name="location" />
                <span>İlçe haritası</span>
              </a>
              <div>
                <Text className="property-banner-location"><ContactIcon name="location" />{property.district}, Sinop</Text>
                <ButtonLink href={districtMap} variant="outline">Haritada görüntüle ↗</ButtonLink>
              </div>
            </div>
            {regions[0] && district && <ButtonLink href={`/bolgeler/${district}`} variant="text">{property.district} bölge rehberi</ButtonLink>}
          </section>}
        </aside>
      </div>
      {related.length > 0 && <section className="property-result-content"><Heading>Benzer gayrimenkuller</Heading><div className="property-result-grid">{related.map((item) => <ListingCard key={item.slug} property={item} />)}</div></section>}
    </Container>
  </main>;
}
