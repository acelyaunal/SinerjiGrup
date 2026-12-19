import { ContactIcon } from "@/components/layout/contact-icon";
import { PropertyIcon } from "@/components/ui/property-icon";
import { PropertyPhoto } from "@/components/property/property-photo";
import { Badge } from "@/components/ui/badge";
import { SiteLink } from "@/components/ui/site-link";
import { Heading, Text } from "@/components/ui/typography";
import { formatPrice, numberFormat, propertyLocation, propertyPath, publicStatuses, type Property } from "./model";
import { PropertyActions } from "./selections";

export function ListingCard({ property, featured = false, catalog = false, sizes = "(min-width: 75rem) 33vw, (min-width: 48rem) 50vw, 100vw" }: {
  property: Property;
  sizes?: string;
  featured?: boolean;
  catalog?: boolean;
}) {
  const image = property.images[0];
  const status = publicStatuses[property.status as keyof typeof publicStatuses];

  const badges = <div className="property-card-badges">
    <Badge tone="accent">{property.deal}</Badge>
    {catalog && <Badge>{property.category}</Badge>}
    {property.origin === "fixture" && <Badge>Demo ilan</Badge>}
    {property.origin === "intake" && <Badge>Taslak</Badge>}
    {status !== "Yayında" && status && <Badge>{status}</Badge>}
  </div>;

  return <article className="sg-property property-discovery-card" data-featured={featured || undefined} data-catalog={catalog || undefined}>
    <div className="sg-property-image">
      {image ? <PropertyPhoto src={image.src} alt={image.alt} fill sizes={sizes} /> : <span>Görsel bulunmuyor</span>}
      {catalog && badges}
      {featured && image && <span className="property-card-photo-count"><PropertyIcon name="photo" />{property.images.length} fotoğraf</span>}
    </div>
    <div className="sg-card-body">
      <div className="property-card-meta">
        {!catalog && badges}
        <Text className="property-card-location">{(featured || catalog) && <ContactIcon name="location" />}{propertyLocation(property)}</Text>
      </div>
      <Heading as="h3" size="title"><SiteLink className="property-card-link" href={propertyPath(property.slug)}>{property.title}</SiteLink></Heading>
      <p className="property-card-price"><strong>{formatPrice.format(property.price)}</strong>{property.deal === "Kiralık" && property.origin !== "intake" ? " / ay" : ""}</p>
      {catalog ? <ul className="property-catalog-specs" aria-label="İlan özellikleri">
        {property.kind === "residential" && property.rooms && <li><PropertyIcon name="grid" />{property.rooms}</li>}
        {property.grossArea !== undefined && <li><PropertyIcon name="scale" />{numberFormat.format(property.grossArea)} m²</li>}
        {property.kind !== "land" && property.floor !== undefined && <li><PropertyIcon name="layers" />{property.floor === 0 ? "Zemin kat" : `${property.floor}. kat`}</li>}
        {property.kind === "land" && property.zoning && <li><PropertyIcon name="land" />{property.zoning}</li>}
      </ul> : <Text className="property-card-spec">{featured && <PropertyIcon name={property.kind === "land" ? "land" : "home"} />}{property.category}{property.grossArea !== undefined && ` · ${numberFormat.format(property.grossArea)} m²`}{property.kind === "residential" && property.rooms ? ` · ${property.rooms}` : ""}</Text>}
      <div className="property-card-bottom">
        <PropertyActions slug={property.slug} title={property.title} coverFavorite={catalog || (featured && !!image)} />
        <SiteLink className="property-card-detail-label" href={propertyPath(property.slug)} aria-label={`İlanı incele: ${property.title}`}>İlanı incele <span aria-hidden="true">↗</span></SiteLink>
      </div>
    </div>
  </article>;
}
