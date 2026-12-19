import { PageHero } from "@/components/layout/page-hero";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { PropertyIcon } from "@/components/ui/property-icon";
import { Heading, Text } from "@/components/ui/typography";
import { company } from "@/config/company";
import { corporatePrinciples } from "./company-content";
import { CorporateNavigation } from "./page-shell";
import "./values-and-credentials.css";

export function CorporateReferencePage({ page, children }: {
  page: { slug: string; title: string; headline: string; intro: string };
  children: ReactNode;
}) {
  const path = page.slug ? `/kurumsal/${page.slug}` : "/kurumsal";
  return <main id="main-content" tabIndex={-1} className="corporate-reference-page">
    <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, ...(page.slug ? [{ href: "/kurumsal", label: "Kurumsal" }] : [])]} current={page.title} path={path} />
    <PageHero image="architecture" className="corporate-reference-hero">
      <Container>
        <Heading as="h1" size="display">{page.title}</Heading>
        <div>
          <p className="corporate-reference-lead">{page.headline}</p>
          <Text>{page.intro}</Text>
        </div>
      </Container>
    </PageHero>
    <Container className="corporate-reference-body">
      <CorporateNavigation path={path} />
      {children}
    </Container>
  </main>;
}

const principleIcons = ["pin", "chat", "trend"] as const;

export function CorporateValues() {
  return <section className="corporate-values-section" aria-labelledby="temel-degerler">
    <p className="corporate-values-label">Değerlerimiz</p>
    <Heading id="temel-degerler">Sinerji Group olarak iş yapma kültürümüzü belirleyen temel değerlerimiz</Heading>
    <div className="corporate-values-cards">
      {corporatePrinciples.map(([title, body], index) => <article className="corporate-reference-panel corporate-value-card" key={title}>
        <span className="corporate-reference-icon"><PropertyIcon name={principleIcons[index]} /></span>
        <div>
          <Heading as="h3" size="title">{title}</Heading>
          <Text>{body}</Text>
        </div>
      </article>)}
    </div>
  </section>;
}

export function CorporateCredentials({ emptyMessage }: { emptyMessage: string }) {
  return <div className="corporate-credentials-layout">
    <aside className="corporate-reference-panel corporate-credentials-info" aria-labelledby="belgeler-hakkinda">
      <div className="corporate-credentials-heading">
        <span className="corporate-reference-icon"><PropertyIcon name="book" /></span>
        <Heading id="belgeler-hakkinda" size="title">Belgelerimiz hakkında</Heading>
      </div>
      <Text>Şirketin yayımlanan yetki belgeleri ve mesleki kayıt bilgileri bu bölümde yer alır.</Text>
      <ButtonLink href="/iletisim" variant="text">Belge bilgisi için iletişime geçin</ButtonLink>
    </aside>
    <section className="corporate-reference-panel corporate-credentials-list" aria-labelledby="yayimlanan-belgeler">
      <Heading id="yayimlanan-belgeler">Yayımlanan yetki belgeleri</Heading>
      {company.licenses.length ? <ul>
        {company.licenses.map(({value, source}) => <li key={`${value.authority}-${value.number}`}>
          <span className="corporate-reference-icon"><PropertyIcon name="book" /></span>
          <div>
            <Heading as="h3" size="title">{value.title}</Heading>
            <Text>Belge No: {value.number} · Düzenleyen kurum: {value.authority}</Text>
          </div>
          <ButtonLink href={source} variant="outline" aria-label={`${value.title} kaynağını görüntüleyin`}>Görüntüle <span aria-hidden="true">↗</span></ButtonLink>
        </li>)}
      </ul> : <div className="corporate-credentials-empty">
        <span className="corporate-reference-icon"><PropertyIcon name="book" /></span>
        <Text>{emptyMessage}</Text>
      </div>}
    </section>
  </div>;
}
