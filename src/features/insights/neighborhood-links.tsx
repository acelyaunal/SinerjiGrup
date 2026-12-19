import { Heading, Text } from "@/components/ui/typography";
import { checkPath, neighborhoodChecks } from "./neighborhood-checks";

export function NeighborhoodLinks() {
  return <section className="insight-stack">
    <Heading>Sinop Merkez’de konut ziyareti</Heading>
    <div className="insight-cards">
      {neighborhoodChecks.map(entry => <article key={entry.slug}>
        <Heading as="h3" size="title"><a href={checkPath(entry.slug)}>{entry.title} ↗</a></Heading>
        <Text>{entry.summary}</Text>
      </article>)}
    </div>
  </section>;
}
