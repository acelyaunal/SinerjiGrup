"use client";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { Heading } from "@/components/ui/typography";

export default function DiscoveryError({ reset }: { reset: () => void }) {
  return <main id="main-content" tabIndex={-1}><Container className="property-results">
    <Heading as="h1">Gayrimenkul portföyü</Heading>
    <ErrorState title="Portföye ulaşılamadı" message="Sonuçları yeniden yüklemeyi deneyin."
      action={<Button type="button" onClick={reset}>Yeniden dene</Button>} />
  </Container></main>;
}
