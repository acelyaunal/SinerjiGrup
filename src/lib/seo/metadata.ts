import type { Metadata } from "next";
import { company } from "@/config/company";
import { parseSiteUrl } from "@/lib/validation/site-url";
import { indexingEnabled } from "./policy";

function sharingImage(path: string) {
  if (path === "/hizmetler") return { url: "/media/hizmetler/kurumsal.webp", alt: "Deniz manzaralı temsili toplantı odası" };
  if (path.startsWith("/bilgi-merkezi/mahalle/")) return { url: "/media/sinop-merkez-960.webp", alt: "Sinop şehir merkezinin yarımadadan görünümü" };
  if (path === "/iletisim") return { url: "/media/iletisim-mimari.webp", alt: "İletişim sayfasının temsili mimari görseli" };
  return { url: "/media/sinop-inceburun-1440.webp", alt: "Sinop İnceburun kıyısı ve Karadeniz’in havadan görünümü" };
}

export function pageMetadata(title: string, description: string, path: string, options: {
  index?: boolean;
  follow?: boolean;
  image?: { url: string; alt: string };
  article?: boolean;
} = {}): Metadata {
  const site = parseSiteUrl(process.env.SITE_URL);
  const url = site && new URL(path, site);
  const fullTitle = title.toLocaleLowerCase("tr-TR").includes(company.brandName.toLocaleLowerCase("tr-TR")) ? title : `${title} | ${company.brandName}`;
  const summary = description.replace(/\s+/g, " ").trim();
  const image = options.image ?? sharingImage(path);
  const images = site ? [{ url: new URL(image.url, site), alt: image.alt }] : undefined;
  const enabled = indexingEnabled();
  return {
    title: fullTitle,
    description: summary,
    ...(url && { alternates: { canonical: url } }),
    robots: { index: enabled && options.index !== false, follow: enabled && options.follow !== false },
    openGraph: { title: fullTitle, description: summary, url, locale: "tr_TR", siteName: company.brandName,
      type: options.article ? "article" : "website", images },
    twitter: { card: "summary_large_image", title: fullTitle, description: summary, images },
  };
}
