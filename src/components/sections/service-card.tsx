import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";

export function ServiceCard({ title, description, href, linkLabel, icon }: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  icon?: ReactNode;
}) {
  return (
    <article className="sg-service sg-card-body">
      {icon && <span className="sg-service-icon" aria-hidden="true">{icon}</span>}
      <Heading as="h3" size="title">{title}</Heading>
      <Text>{description}</Text>
      <ButtonLink href={href} variant="text">{linkLabel} <span aria-hidden="true">↗</span></ButtonLink>
    </article>
  );
}
