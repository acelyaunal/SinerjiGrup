import { PageHero } from "@/components/layout/page-hero";
import { TabNav } from "@/components/layout/tab-nav";
import { corporateLinks } from "./company-content";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import type { NavItem } from "@/components/layout/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Heading, Text } from "@/components/ui/typography";
import { Badge } from "@/components/ui/badge";
import "./corporate.css";

export function CorporatePage({ path, title, headline, intro, ancestors = [], draft = false, draftLabel = "Yayımlanmamış hizmet taslağı", className, children }: {
  path?: string;
  title: string;
  headline?: string;
  intro: string;
  ancestors?: readonly NavItem[];
  draft?: boolean;
  draftLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  const isCorporate = path === "/kurumsal" || path?.startsWith("/kurumsal/");
  const isSubpage = path?.startsWith("/kurumsal/");
  const classes = ["corporate", isCorporate && "corporate-family", className].filter(Boolean).join(" ");
  return (
    <main id="main-content" tabIndex={-1} className={classes}>
      <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }, ...ancestors]} current={title} path={draft ? undefined : path} />
      <PageHero className="corporate-hero">
        <Container className="corporate-hero-inner">
          <div>
            {draft && <Badge tone="accent">{draftLabel}</Badge>}
            <Heading as="h1" size="display">{title}</Heading>
          </div>
          <div>
            {headline && <p className="corporate-headline">{headline}</p>}
            <Text>{intro}</Text>
          </div>
        </Container>
      </PageHero>
      <Container className="corporate-body">
        {isSubpage && <CorporateNavigation path={path} />}
        {children}
      </Container>
    </main>
  );
}

export function CorporateNavigation({ path, className = "" }: { path?: string; className?: string }) {
  return <TabNav current={path} items={corporateLinks} label="Kurumsal sayfalar" className={`corporate-nav ${className}`} />;
}
