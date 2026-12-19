import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { Heading, Text } from "@/components/ui/typography";

export function ReadingPage({ title, category, intro, children }: {
  title: string;
  category?: string;
  intro?: string;
  children: ReactNode;
}) {
  return <main id="main-content" tabIndex={-1}>
    <header className="sg-page-hero"><Container className="home-reading-header">
      {category && <p className="home-label">{category}</p>}
      <Heading as="h1" size="display">{title}</Heading>
      {intro && <Text className="home-intro">{intro}</Text>}
    </Container></header>
    <Container className="home-reading">{children}
    </Container>
  </main>;
}

export function SourceList({ sources }: { sources: { label: string; href: string }[] }) {
  if (!sources.length) return null;

  return <section className="home-prose home-sources" aria-label="Kaynaklar">
    <Heading size="title">Kaynaklar</Heading>
    <ul>{sources.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
  </section>;
}
