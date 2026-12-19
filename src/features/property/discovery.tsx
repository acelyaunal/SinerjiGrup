import { PageHero } from "@/components/layout/page-hero";
import Image from "next/image";
import { founderContent } from "@/features/team/founder-content";
import { PropertyIcon } from "@/components/ui/property-icon";
import { inceburunPhoto, photoLicense } from "@/features/home/editorial";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { Heading, Text } from "@/components/ui/typography";
import { cache } from "react";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { trackingKey } from "@/lib/seo/policy";
import { ListingCard } from "./listing-card";
import { PropertyFilters, PropertySort } from "./property-filters";
import { propertyRepository } from "./repository";
import { collections, listingHref, parseCriteria, type Collection, type Query } from "./search";
import { SelectionsLinks } from "./selections";
import "./property.css";

const collectionIcons = ["home", "key", "layers", "building"] as const;

export const basePath = "/gayrimenkul";
const baseTitle = "Sinop Gayrimenkul Portföyü";
const baseIntro = "Sinop’ta satılık ve kiralık daireleri, arsaları ve ticari gayrimenkulleri ilçe, mahalle, fiyat ve kullanım alanına göre karşılaştırın.";

const resultsFor = cache(async (serialized: string, collectionSlug?: string) => {
  const query = JSON.parse(serialized) as Query;
  const significant = Object.fromEntries(Object.entries(query).filter(([key, value]) => !trackingKey.test(key) && value !== undefined));
  const parsed = parseCriteria(significant);
  const collection = collections.find(row => row.slug === collectionSlug);
  if (!parsed.success || (collection?.deal && parsed.data.islem && collection.deal !== parsed.data.islem)) notFound();

  const criteria = parsed.data;
  const facets = Object.keys(significant).some(key => {
    if (key === "sayfa") return false;
    if (key === "sirala") return criteria.sirala !== "yeni";
    if (key === "gorunum") return criteria.gorunum !== "izgara";
    if (key === "islem" && criteria.islem === collection?.deal) return false;
    return significant[key] !== "";
  });
  const result = await propertyRepository.search(criteria, collection);
  if ((criteria.sayfa ?? 1) > result.pages) notFound();
  return { criteria, result, facets };
});

export async function discoveryMetadata(query: Query, collection?: Collection): Promise<Metadata> {
  const path = collection ? `${basePath}/${collection.slug}` : basePath;
  const { result, facets } = await resultsFor(JSON.stringify(query), collection?.slug);
  const page = !facets && result.page > 1 ? result.page : undefined;
  const name = collection ? `Sinop ${collection.title.toLocaleLowerCase("tr-TR")}` : baseTitle;
  const description = collection?.intro ?? baseIntro;
  return pageMetadata(page ? `${name} · Sayfa ${page}` : name,
    page ? `${description} Portföy sonuçlarının ${page}. sayfası.` : description, page ? `${path}?sayfa=${page}` : path,
    { index: !facets && result.total > 0 && result.items.every((property) => property.origin === "verified") });
}

export async function Discovery({ query, collection }: { query: Query; collection?: Collection }) {
  const path = collection ? `${basePath}/${collection.slug}` : basePath;
  const { criteria, result, facets } = await resultsFor(JSON.stringify(query), collection?.slug);
  const title = criteria?.secim === "favoriler" ? "Favori ilanlar" : collection?.title ?? baseTitle;

  return <main id="main-content" tabIndex={-1} className="property-discovery property-catalog">
    <PageHero className="property-intro">
      <Image src="/media/sinop-inceburun-1920-v1.avif" alt="" fill quality={85} sizes="(min-width: 48rem) 62vw, 100vw" className="property-banner-image" fetchPriority="high" />
      <Container>
      <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, ...(collection || criteria?.secim ? [{ href: basePath, label: "Gayrimenkul" }] : [])]} current={title} path={!facets && result.total ? result.page > 1 ? `${path}?sayfa=${result.page}` : path : undefined} />
      <Heading as="h1" size="display">{title}</Heading><Text>{collection?.intro ?? baseIntro}</Text>
      <nav aria-label="Portföy kategorileri" className="property-categories">
        {[{ href: basePath, label: "Tüm ilanlar", icon: "grid" as const }, ...collections.map((item, index) => ({ href: `${basePath}/${item.slug}`, label: item.title, icon: collectionIcons[index] ?? "building" }))].map(({ href, label, icon }) =>
          <a key={href} href={href} aria-current={href === path && !criteria?.secim ? "page" : undefined}><PropertyIcon name={icon} />{label}</a>)}
      </nav>
      <p className="property-banner-credit"><a href={inceburunPhoto.source}>{inceburunPhoto.author}</a> · <a href={photoLicense}>CC BY-SA 4.0</a> · Kadraj uyarlaması</p>
    </Container></PageHero>
    <Container className="property-results">
      {!criteria?.secim && <PropertyFilters path={path} criteria={criteria} collection={collection} />}
      <section className="property-result-content" aria-labelledby="results-heading" id="sonuclar">
        <div className="property-results-bar">
          <div className="property-result-heading">
            <Heading id="results-heading" size="title">Arama sonuçları</Heading>
            <p>{result.total} ilan bulundu</p>
            {result.items.some(property => property.origin === "intake") && <p className="property-catalog-preview">Portföy önizlemesi · Yayın onayı bekliyor</p>}
          </div>
          <div className="property-result-tools"><SelectionsLinks />
            {!criteria.secim && <>
              {result.total > 0 && <PropertySort path={path} criteria={criteria} />}
              <nav aria-label="Görünüm seçenekleri" className="property-view-toggle">
                <a rel="nofollow" href={listingHref(path, criteria, { gorunum: "izgara" }) + "#sonuclar"} aria-label="Izgara" aria-current={criteria.gorunum === "izgara" ? "true" : undefined}><PropertyIcon name="grid" /></a>
                <a rel="nofollow" href={listingHref(path, criteria, { gorunum: "liste" }) + "#sonuclar"} aria-label="Liste" aria-current={criteria.gorunum === "liste" ? "true" : undefined}><PropertyIcon name="list" /></a>
              </nav>
            </>}
          </div>
        </div>
        {result.total ? <>
            <div className="property-result-grid" data-view={criteria.gorunum}>{result.items.map((property) => <ListingCard key={property.slug} property={property} catalog />)}</div>
            {result.pages > 1 && <nav className="home-actions" aria-label="Sonuç sayfaları">
              <span>Sayfa {result.page} / {result.pages}</span>
              {result.page > 1 && <ButtonLink rel={facets ? "nofollow" : undefined} href={listingHref(path, criteria, { sayfa: result.page - 1 }) + "#sonuclar"} variant="outline">Önceki sayfa</ButtonLink>}
              {result.page < result.pages && <ButtonLink rel={facets ? "nofollow" : undefined} href={listingHref(path, criteria, { sayfa: result.page + 1 }) + "#sonuclar"} variant="outline">Sonraki sayfa</ButtonLink>}
            </nav>}
          </> : <EmptyState title={criteria.secim ? "Gösterilecek favori ilan yok" : facets || result.inventory ? "Aramanızla eşleşen ilan bulunamadı" : "Gösterilecek ilan bulunmuyor"}
            message={criteria.secim ? "Favorilerinize eklediğiniz erişilebilir ilanlar burada görünür." : "Filtrelerinizi değiştirebilir veya Sinop bölge rehberlerine göz atabilirsiniz."}
            action={<ButtonLink href={criteria.secim ? basePath : "/#bolgeler"} variant="text">{criteria.secim ? "Portföye dön" : "Sinop bölge rehberleri"}</ButtonLink>} />}
      </section>
      {!criteria.secim && !collection && <aside className="property-catalog-founder" aria-label="Kurucumuz">
        <Image src={founderContent.portrait} alt="" width={204} height={192} sizes="88px" />
        <div><Heading size="title">Numan Ogün Öztürk</Heading><Text>{founderContent.title}</Text></div>
        <ButtonLink href="/kurumsal/kurucumuz" variant="text">Kurucumuzun profili ↗</ButtonLink>
      </aside>}
    </Container>
  </main>;
}
