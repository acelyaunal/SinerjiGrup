import { checkPath, neighborhoodChecks } from "../../features/insights/neighborhood-checks.ts";
import { parseSiteUrl } from "../validation/site-url.ts";

export function isProtectedPreview(env: NodeJS.ProcessEnv = process.env) {
  return env.VERCEL_ENV === "preview" || env.SG_PROTECTED_PREVIEW === "true";
}

export function indexingEnabled(env: NodeJS.ProcessEnv = process.env) {
  return !isProtectedPreview(env) && env.SEO_INDEXING === "true" && env.NODE_ENV === "production" &&
    (!env.VERCEL_ENV || env.VERCEL_ENV === "production") && !!parseSiteUrl(env.SITE_URL);
}

export const privateRobots = { index: false, follow: false };
export const seoPath = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/;
export const collectionPath = ["/gayrimenkul", "/gayrimenkul/satilik", "/gayrimenkul/kiralik", "/gayrimenkul/arsa-arazi", "/gayrimenkul/ticari"];
export const hubs = ["/bilgi-merkezi", "/bolgeler", "/hizmetler"];
export const basicPages = ["/", "/kurumsal", "/kurumsal/hakkimizda", "/kurumsal/kurucumuz", "/kurumsal/kadromuz", "/kurumsal/degerlerimiz", "/iletisim", ...neighborhoodChecks.map(entry => checkPath(entry.slug))];
export const trackingKey = /^(utm_[a-z0-9_]+|gclid|gbraid|wbraid|fbclid|msclkid)$/;
