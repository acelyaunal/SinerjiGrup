import { crawlerRules } from "@/lib/seo/crawlers";
import type { MetadataRoute } from "next";
import { indexingEnabled } from "@/lib/seo/policy";
import { parseSiteUrl } from "@/lib/validation/site-url";

export default function robots(): MetadataRoute.Robots {
  const site = parseSiteUrl(process.env.SITE_URL);
  const enabled = indexingEnabled();
  return {
    rules: crawlerRules(enabled, process.env.SEO_AI_SEARCH === "true"),
    ...(enabled && site ? { sitemap: new URL("/sitemap.xml", site).href } : {}),
  };
}
