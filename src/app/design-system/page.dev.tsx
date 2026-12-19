import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Tasarım Sistemi · Sinerji Group",
  robots: { index: false, follow: false },
};

export default async function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const { DesignPreview } = await import("@/features/design-preview/design-preview");
  return <DesignPreview />;
}
