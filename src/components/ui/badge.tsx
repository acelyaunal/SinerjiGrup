import type { ReactNode } from "react";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "error" }) {
  return <span className="sg-badge" data-tone={tone}>{children}</span>;
}
