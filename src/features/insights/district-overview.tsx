import Image from "next/image";
import Link from "next/link";
import { PropertyIcon } from "@/components/ui/property-icon";
import { districtMedia } from "./district-media";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { districtNames } from "./model";

import { districtOrder, districtProfiles } from "./district-content";

export function DistrictOverview() {
  return <>
    <section className="district-directory" id="ilceler" aria-label="Sinop’un dokuz ilçesi">
      <nav className="district-directory-nav" aria-label="İlçeler">
        <a href="#ilceler" className="district-all"><PropertyIcon name="grid" /> Tüm ilçeler ({districtOrder.length})</a>
        {districtOrder.map(slug => <a key={slug} href={`/bolgeler/${slug}`}>{slug === "merkez" ? "Merkez" : districtNames[slug]}</a>)}
      </nav>
      <div className="district-directory-grid">
        {districtOrder.map(slug => {
          const entry = districtProfiles.find(([key]) => key === slug);
          if (!entry) return null;
          const [, location, description] = entry;
          const media = districtMedia[slug];
          const href = `/bolgeler/${slug}`;
          return <Link className="district-directory-card" id={`ilce-${slug}`} key={slug} href={href} aria-labelledby={`ilce-adi-${slug}`}>
            <div className="district-directory-photo">
              <Image src={media.src} alt={media.alt} fill sizes="(min-width: 64rem) 25vw, (min-width: 36rem) 50vw, 100vw" />
            </div>
            <div className="district-directory-body">
              <Heading as="h2" size="title" id={`ilce-adi-${slug}`}><PropertyIcon name="pin" />{districtNames[slug]}</Heading>
              <Text>{location}. {description.split(". ")[0].replace(/\.$/, "")}.</Text>
              <span className="district-directory-link" aria-hidden="true">→</span>
            </div>
          </Link>;
        })}
      </div>
      <details className="district-media-credits">
        <summary>Görsel kaynakları ve lisanslar</summary>
        <ul>{districtOrder.map(slug => {
          const media = districtMedia[slug];
          return <li key={slug}>{districtNames[slug]} · <a href={media.source}>{media.author}</a> · <a href={media.license}>{media.licenseLabel}</a> · Boyut ve kadraj uyarlaması</li>;
        })}</ul>
      </details>
    </section>
    <section className="insight-stack district-next">
      <Heading size="title">Bölge seçiminizi daraltın</Heading>
      <Text>Günlük ulaşım, düzenli giderler ve mülkün kullanım durumunu aynı ölçütlerle karşılaştırın.</Text>
      <div className="home-actions"><ButtonLink href="/gayrimenkul">Portföyü inceleyin</ButtonLink><ButtonLink href="/iletisim#iletisim-formu" variant="outline">Bölge hakkında görüşün</ButtonLink></div>
    </section>
  </>;
}
