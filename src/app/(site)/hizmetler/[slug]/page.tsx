import { pageMetadata } from "@/lib/seo/metadata";
import { entityIds, entityUrl, JsonLd } from "@/lib/seo/schema";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { CorporatePage } from "@/features/corporate/page-shell";
import { visibleServices } from "@/features/corporate/services";

type Props = { params: Promise<{ slug: string }> };

function catalog() {
  return visibleServices(process.env.NODE_ENV === "development");
}

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog().map(({ slug }) => ({ slug }));
}

async function resolveService({ params }: Props) {
  const { slug } = await params;
  const service = catalog().find((entry) => entry.slug === slug);
  if (!service) notFound();
  return service;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const service = await resolveService(props);
  return pageMetadata(service.name, service.intro, `/hizmetler/${service.slug}`, { index: !!service.approval });
}

export default async function ServicePage(props: Props) {
  const service = await resolveService(props);
  const related = catalog().filter(({ slug }) => service.related.includes(slug));
  const path = `/hizmetler/${service.slug}`;
  const url = entityUrl(path);
  return <CorporatePage path={path} title={service.name} headline={service.headline} intro={service.intro}
    ancestors={[{ href: "/hizmetler", label: "Hizmetler" }]} draft={!service.approval}>
    {url && service.approval && <JsonLd data={{ "@type": "Service", "@id": url + "#service", name: service.name, description: service.intro, url, provider: { "@id": entityIds().organization } }} />}
    <div className="corporate-grid">
      <section className="corporate-section"><Heading size="title">Kimler için?</Heading><Text>{service.needs}</Text></section>
      <section className="corporate-section"><Heading size="title">Kapsam</Heading><ul>{service.scope.map((item) => <li key={item}>{item}</li>)}</ul></section>
      <section className="corporate-section"><Heading size="title">Çalışma süreci</Heading><ol>{service.steps.map((item) => <li key={item}>{item}</li>)}</ol></section>
      <section className="corporate-section"><Heading size="title">Mesleki uzmanlık</Heading>
        {service.approval ? <><Text>{service.approval.expertise}</Text><a href={service.approval.source}>Doğrulama kaynağı</a></> : <Text>Deneyim ve yetki bilgileri şirket teyidi bekliyor.</Text>}
        <ButtonLink href="/kurumsal/yetki-belgeleri" variant="text">Yetki belgelerini inceleyin</ButtonLink>
      </section>
    </div>
    <section className="corporate-section"><Heading size="title">Sık sorulan sorular</Heading>
      <div className="corporate-faq">{service.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><Text>{answer}</Text></details>)}</div>
    </section>
    <div className="corporate-grid">
      <section className="corporate-section"><Heading size="title">İlgili içerikler</Heading>
        <ul><li><a href={service.resource.href}>{service.resource.label}</a></li>
          {related.map((item) => <li key={item.slug}><a href={`/hizmetler/${item.slug}`}>{item.name}{item.approval ? "" : " · Taslak"}</a></li>)}</ul>
      </section>
      <section className="corporate-panel"><Heading size="title">Görüşme talebi</Heading>
        <Text>Görüşmek istediğiniz konuyu ve ilk sorularınızı hazırlayın.</Text><ButtonLink href="/iletisim#iletisim-formu">Görüşme seçenekleri</ButtonLink>
      </section>
    </div>
  </CorporatePage>;
}
