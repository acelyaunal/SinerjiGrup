import Image, { type ImageProps } from "next/image";
import { SiteLink } from "@/components/ui/site-link";
import { Badge } from "@/components/ui/badge";
import { Heading, Text } from "@/components/ui/typography";

export function PropertyCard({ title, location, details, image, badge, href }: {
  title: string;
  location: string;
  details?: string;
  image: Pick<ImageProps, "src" | "alt" | "sizes">;
  badge?: string;
  href: string;
}) {
  return (
    <article className="sg-property">
      <div className="sg-property-image"><Image src={image.src} alt={image.alt} fill sizes={image.sizes ?? "(min-width: 64rem) 50vw, 100vw"} /></div>
      <div className="sg-card-body">
        {badge && <Badge tone="accent">{badge}</Badge>}
        <Text>{location}</Text>
        <Heading as="h3" size="title"><SiteLink href={href}>{title} <span aria-hidden="true">↗</span></SiteLink></Heading>
        {details && <Text>{details}</Text>}
      </div>
    </article>
  );
}
