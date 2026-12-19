import type { Metadata } from "next";
import type { ReactNode } from "react";
import { tr } from "@/i18n/tr";
import { parseSiteUrl } from "@/lib/validation/site-url";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: tr.projectName,
  description: tr.status,
  metadataBase: parseSiteUrl(process.env.SITE_URL),
  verification: {
    google: process.env.SEO_GOOGLE_VERIFICATION || undefined,
    other: process.env.SEO_BING_VERIFICATION ? { "msvalidate.01": process.env.SEO_BING_VERIFICATION } : undefined,
  },
  robots: { index: false, follow: false },
  other: { bingbot: "noarchive" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang={tr.locale}>
      <body>{children}</body>
    </html>
  );
}
