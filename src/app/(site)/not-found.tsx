import "@/features/insights/insights.css";
import { Container } from "@/components/layout/container";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";

export default function NotFound() {
  return <main id="main-content" tabIndex={-1} className="sg-theme insight-page">
    <header className="sg-page-hero"><Container className="home-reading-header">
      <Heading as="h1" size="display">Sayfa bulunamadı</Heading>
      <Text>Bu adres değişmiş olabilir veya içerik yayından kaldırılmış olabilir.</Text>
    </Container></header>
    <Container className="insight-content"><div className="home-actions"><ButtonLink href="/">Ana sayfaya dön</ButtonLink><ButtonLink href="/gayrimenkul" variant="outline">Gayrimenkul portföyü</ButtonLink></div>
    </Container>
  </main>;
}
