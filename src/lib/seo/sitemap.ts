import { personPath } from "@/features/team/model";
import { publishedTeam } from "@/features/team/repository";
import { visibleServices } from "@/features/corporate/services";
import { parseSiteUrl } from "@/lib/validation/site-url";
import { basicPages, collectionPath, hubs, indexingEnabled } from "./policy";
import { seoCatalog } from "./repository";

const namespace = "http://www.sitemaps.org/schemas/sitemap/0.9";
const shardSize = 45000;
const xml = (s: string) => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[c]!);

function response(body: string, status = 200) {
  return new Response(body, { status, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function sitemap(shard?: number) {
  const site = parseSiteUrl(process.env.SITE_URL);
  if (!site || !indexingEnabled()) return response("", 404);
  const [entries, team] = await Promise.all([seoCatalog(), publishedTeam()]);
  const matches = [
    entries.some(row => row.path.startsWith("/portfoy/")),
    entries.some(row => row.deal === "Satılık"),
    entries.some(row => row.deal === "Kiralık"),
    entries.some(row => row.kind === "land"),
    entries.some(row => row.kind === "commercial"),
  ];
  const services = visibleServices(false);
  const urls = new Map<string, string | undefined>([
    ...[...basicPages, ...collectionPath.filter((_, i) => matches[i]), ...hubs,
      ...services.map(service => `/hizmetler/${service.slug}`)].map(path => [path, undefined] as const),
    ...team.map(profile => [personPath(profile.slug), new Date(profile.updatedAt).toISOString()] as const),
    ...entries.map(entry => [entry.path, new Date(entry.updated_at).toISOString()] as const),
  ]);
  const absolute = (path: string) => xml(new URL(path, site).href);
  const intro = '<?xml version="1.0" encoding="UTF-8"?>';
  const count = Math.ceil(urls.size / shardSize);
  if (shard === undefined && count > 1) {
    return response(intro + `<sitemapindex xmlns="${namespace}">` +
      Array.from({ length: count }, (_, i) => `<sitemap><loc>${absolute(`/sitemaps/${i}.xml`)}</loc></sitemap>`).join("") + "</sitemapindex>");
  }
  if (shard !== undefined && (count === 1 || shard >= count)) return response("", 404);
  const start = (shard ?? 0) * shardSize;
  return response(intro + `<urlset xmlns="${namespace}">` + [...urls].slice(start, start + shardSize).map(([path, modified]) =>
    `<url><loc>${absolute(path)}</loc>${modified ? `<lastmod>${modified}</lastmod>` : ""}</url>`).join("") + "</urlset>");
}
