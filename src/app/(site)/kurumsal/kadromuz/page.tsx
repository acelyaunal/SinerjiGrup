import { PageHero } from "@/components/layout/page-hero";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { PropertyIcon } from "@/components/ui/property-icon";
import { SiteLink } from "@/components/ui/site-link";
import { Heading, Text } from "@/components/ui/typography";
import { CorporateNavigation } from "@/features/corporate/page-shell";
import { founderContent } from "@/features/team/founder-content";
import { founderSlug, personPath, teamPath } from "@/features/team/model";
import { publicDirectory } from "@/features/team/repository";
import { pageMetadata } from "@/lib/seo/metadata";
import "@/features/team/directory.css";

export const metadata = pageMetadata("Kadromuz", "Sinerji Group kurucusu ve onaylı ekip profilleri.", teamPath);

const founderHighlights = [
  ["building", "Bankacılık", "Şube yönetimi"],
  ["layers", "Finans yönetimi", "Şirket finansmanı"],
  ["team", "Ekip yönetimi", "Koordinasyon"],
] as const;

export default async function TeamPage() {
  const people = await publicDirectory();
  const founder = people.find(profile => profile.slug === founderSlug);
  const members = people.filter(profile => profile.slug !== founderSlug);

  return <main id="main-content" tabIndex={-1} className="team-directory-page">
    <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, { href: "/kurumsal", label: "Kurumsal" }]} current="Kadromuz" path={teamPath} />
    <PageHero image="architecture" className="directory-hero">
      <Container>
        <Heading as="h1" size="display">Kadromuz</Heading>
        <div>
          <p className="directory-hero-lead">Deneyim, uzmanlık ve güven</p>
          <Text>Sinerji Group’un kurucusunu ve Sinop’taki gayrimenkul danışmanlarını tanıyın.</Text>
        </div>
      </Container>
    </PageHero>
    <Container className="directory-content">
      <CorporateNavigation path={teamPath} />

      {founder && <section className="directory-founder" aria-labelledby="kadromuz-kurucu">
        {founder.portrait && <div className="directory-founder-photo" data-original-portrait={founder.portrait === founderContent.portrait || undefined}>
          <Image src={founder.portrait} alt={founder.name} fill unoptimized={founder.portrait === founderContent.portrait} sizes="(min-width: 70rem) 250px, 200px" />
        </div>}
        <div className="directory-founder-copy">
          <Heading id="kadromuz-kurucu">{founder.name}</Heading>
          <p className="directory-role">{founder.title}</p>
          <Text>Bankacılıkta şube müdürlüğü, şirket finansmanında finans müdürlüğü ve danışmanlık deneyimine sahiptir.</Text>
        </div>
        <div className="directory-founder-details">
          <ul className="directory-highlights" aria-label="Kurucunun deneyim alanları">
            {founderHighlights.map(([icon, title, detail]) => <li key={title}>
              <PropertyIcon name={icon} />
              <strong>{title}</strong>
              <span>{detail}</span>
            </li>)}
          </ul>
          <div className="directory-actions">
            <ButtonLink href={personPath(founder.slug)}>Detaylı profil <span aria-hidden="true">→</span></ButtonLink>
            {founder.linkedin && <ButtonLink href={founder.linkedin} variant="outline">LinkedIn’de görüntüle</ButtonLink>}
          </div>
        </div>
      </section>}

      {members.length > 0 && <section className="directory-advisors" aria-labelledby="danismanlarimiz">
        <div className="directory-section-heading">
          <Heading id="danismanlarimiz">Danışmanlarımız</Heading>
          <Text>Danışmanlarımızın profillerini inceleyin.</Text>
        </div>
        <ul className="directory-grid">
          {members.map(profile => <li key={profile.slug}>
            <SiteLink href={personPath(profile.slug)} className="directory-card" aria-label={`${profile.name} profilini inceleyin`}>
              <div className="directory-card-photo">
                {profile.portrait ? <Image src={profile.portrait} alt="" fill sizes="120px" /> :
                  <span aria-hidden="true">{profile.name.split(" ").map(part => part[0]).join("")}</span>}
              </div>
              <div className="directory-card-copy">
                <Heading as="h3" size="title">{profile.name}</Heading>
                <p className="directory-role">{profile.title}</p>
                {profile.specialties?.length ? <Text>{profile.specialties.join(" · ")}</Text> : null}
              </div>
              <span className="directory-card-arrow" aria-hidden="true">→</span>
            </SiteLink>
          </li>)}
        </ul>
      </section>}
    </Container>
  </main>;
}
