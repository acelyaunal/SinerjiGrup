import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { Heading, Text } from "@/components/ui/typography";
import { checkPath, neighborhoodChecks } from "@/features/insights/neighborhood-checks";
import { pageMetadata } from "@/lib/seo/metadata";
import "@/features/insights/insights.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return neighborhoodChecks.map(({ slug }) => ({ slug }));
}

async function checklist({ params }: Props) {
  const { slug } = await params;
  return neighborhoodChecks.find(entry => entry.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const entry = await checklist(props);
  return pageMetadata(`Sinop ${entry.title}`, entry.summary, checkPath(entry.slug));
}

export default async function Page(props: Props) {
  const entry = await checklist(props);
  const path = checkPath(entry.slug);
  return <main id="main-content" tabIndex={-1} className="insight-page">
    <PageHero className="insight-hero"><Container>
      <Breadcrumbs ancestors={[{href:"/",label:"Ana Sayfa"},{href:"/bilgi-merkezi",label:"Bilgi Merkezi"}]}
        current={entry.title} path={path} showNavigation />
      <div className="insight-hero-grid"><div>
        <p className="insight-eyebrow">Sinop Merkez · Konut ziyareti</p>
        <Heading as="h1" size="display">{entry.title}</Heading>
      </div><Text>{entry.summary}</Text></div>
    </Container></PageHero>
    <Container className="insight-content">
      <div className="insight-cards">{entry.sections.map(([heading, body]) =>
        <article key={heading}><Heading size="title">{heading}</Heading><Text>{body}</Text></article>)}</div>
      <section className="insight-stack">
        <Heading size="title">Adres kaynakları</Heading>
        <ul><li><a href="https://www.sinop.bel.tr/mahallelerimiz/">Sinop Belediyesi · Mahalleler</a></li>
          {entry.sources.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
      </section>
      <div className="home-actions">
        <ButtonLink href={`/gayrimenkul?ilce=Merkez&mahalle=${entry.name}`} rel="nofollow">{entry.name} için portföyde ara</ButtonLink>
        <ButtonLink href="/bolgeler/merkez" variant="text">Sinop Merkez rehberi</ButtonLink>
      </div>
    </Container>
  </main>;
}
