import type { ReactNode } from "react";
import { Heading, Text } from "./typography";

export function Skeleton({ label = "İçerik yükleniyor" }: { label?: string }) {
  return (
    <div className="sg-skeleton" role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true"><div /><div /><div /></div>
    </div>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="sg-state">
      <Heading as="h3" size="title">{title}</Heading><Text>{message}</Text>{action}
    </div>
  );
}

export function ErrorState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="sg-state sg-state-error">
      <div role="alert"><Heading as="h3" size="title">{title}</Heading><Text>{message}</Text></div>
      {action}
    </div>
  );
}
