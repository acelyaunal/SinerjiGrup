import { Heading, Text } from "@/components/ui/typography";

export function SectionHeading({ id, title, description }: { id: string; title: string; description?: string }) {
  return (
    <div className="sg-section-heading">
      <Heading id={id}>{title}</Heading>
      {description && <Text>{description}</Text>}
    </div>
  );
}
