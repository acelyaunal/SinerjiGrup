import { parseArgs } from "node:util";

const { values } = parseArgs({ options: { origin: { type: "string" }, sitemap: { type: "string" } } });
if (!values.origin) throw new Error("Kullanım: node scripts/audit-seo.mjs --origin https://alan-adiniz");
const origin = new URL(values.origin);
const canonicalOrigin = new URL(values.sitemap ?? origin.href).origin;
const requestUrl = path => new URL(path, origin);
const decode = value => value.replace(/&amp;/g, "&").replace(/&#x26;/gi, "&").replace(/&#38;/g, "&");
const locations = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(decode(match[1])));
const pending = ["/"];
const crawled = new Set();
const indexed = new Map();
const issues = [];
const redirects = new Map();
const paths = new Set();
const sitemapPath = values.sitemap ? new URL(values.sitemap).pathname : "/sitemap.xml";
const sitemaps = [sitemapPath];
const robots = await fetch(requestUrl("/robots.txt"), { redirect: "manual", signal: AbortSignal.timeout(15000) });
const robotsText = await robots.text();
if (!robots.ok || !robotsText.split(/\r?\n/).some(line =>
  line.replace(/^sitemap:\s*/i, "").trim() === new URL(sitemapPath, canonicalOrigin).href
)) issues.push("robots.txt içinde doğru site haritası bildirimi bulunamadı.");

for (const path of sitemaps) {
  const res = await fetch(requestUrl(path), { redirect: "manual", signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Site haritası ${path} HTTP ${res.status}. Dizin politikasını ve alan adını kontrol edin.`);
  const xml = await res.text();
  for (const url of locations(xml)) {
    if (url.origin !== canonicalOrigin || url.search || url.hash) issues.push(`Geçersiz sitemap adresi ${url.href}`);
    else if (xml.includes("<sitemapindex")) {
      if (!sitemaps.includes(url.pathname)) sitemaps.push(url.pathname);
    } else paths.add(url.pathname);
  }
}

async function scan(path, discover) {
  const res = await fetch(requestUrl(path), { redirect: "manual", signal: AbortSignal.timeout(15000) });
  const location = res.headers.get("location");
  if (res.status >= 300 && res.status < 400 && location && discover) {
    const target = new URL(location, origin);
    if ([origin.origin, canonicalOrigin].includes(target.origin)) pending.push(target.pathname + target.search);
    redirects.set(path, location);
  }
  if (res.status !== 200) return { status: res.status };
  const html = await res.text();
  const canonical = html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i)?.[1];
  const noindex = /noindex/i.test(res.headers.get("x-robots-tag") ?? "") ||
    /<meta\b[^>]*\bname="robots"[^>]*\bcontent="[^"]*noindex/i.test(html);
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  const description = html.match(/<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]*)"/i)?.[1];
  const h1s = (html.match(/<h1(?:\s|>)/gi) ?? []).length;
  if (paths.has(path)) {
    const cover = html.match(/<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"/i)?.[1];
    if (!cover || URL.parse(decode(cover))?.protocol !== "https:") issues.push(`Paylaşım görseli eksik ${path}`);
    const graphs = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
    if (!graphs.length) issues.push(`Yapılandırılmış veri eksik ${path}`);
    for (const graph of graphs) {
      try { JSON.parse(graph[1]); } catch { issues.push(`Geçersiz JSON-LD ${path}`); }
    }
  }
  if (discover) {
    for (const tag of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/gi)) {
      if (/rel="[^"]*nofollow/i.test(tag[0])) continue;
      const href = decode(tag[1]);
      if (href.startsWith("#")) continue;
      const url = new URL(href, requestUrl(path));
      if (![origin.origin, canonicalOrigin].includes(url.origin) || /\.|^\/(admin|personel|api)(\/|$)/.test(url.pathname)) continue;
      if (url.search && !/^\?sayfa=[1-9]\d*$/.test(url.search)) continue;
      const next = url.pathname + url.search;
      if (!crawled.has(next)) pending.push(next);
    }
  }
  return { status: res.status, canonical: canonical && URL.parse(decode(canonical))?.href, noindex, title, description, h1s };
}

for (const path of pending) {
  if (crawled.has(path)) continue;
  crawled.add(path);
  const result = await scan(path, true);
  if (paths.has(path)) indexed.set(path, result);
  else if (result.status === 200 && !result.noindex && !path.includes("?") &&
    result.canonical === new URL(path, canonicalOrigin).href) issues.push(`Site haritasında eksik sayfa ${path}`);
  if (result.status >= 400) issues.push(`Bağlantı HTTP ${result.status} ${path}`);
}

for (const [path, location] of redirects) {
  const target = new URL(location, origin);
  const to = target.pathname + target.search;
  if ([origin.origin, canonicalOrigin].includes(target.origin) && redirects.has(to)) {
    issues.push(`Yönlendirme zinciri veya döngüsü ${path} → ${to}`);
  }
}
const orphans = [...paths].filter(path => !crawled.has(path));
for (const path of orphans) indexed.set(path, await scan(path, false));
const titles = new Map();
const descriptions = new Map();
for (const [path, row] of indexed) {
  const expected = new URL(path, canonicalOrigin).href;
  if (row.status !== 200 || row.noindex || row.canonical !== expected || !row.title || !row.description || row.h1s !== 1) {
    issues.push(`Sitemap ve HTML uyuşmazlığı ${path} ${JSON.stringify(row)}`);
  }
  for (const [value, map, label] of [[row.title, titles, "Başlık"], [row.description, descriptions, "Açıklama"]]) {
    if (!value) continue;
    if (map.has(value)) issues.push(`${label} tekrarı ${map.get(value)} ve ${path}`);
    else map.set(value, path);
  }
}
console.log(JSON.stringify({ checked: crawled.size, sitemap: paths.size, redirects: Object.fromEntries(redirects), orphans, issues }, null, 2));
if (orphans.length || issues.length) process.exitCode = 1;
