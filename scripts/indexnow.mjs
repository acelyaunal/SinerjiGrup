import { readFile } from "node:fs/promises";

const site = process.env.SITE_URL && new URL(process.env.SITE_URL);
const key = process.env.SEO_INDEXNOW_KEY;
if (!site || site.protocol !== "https:" || site.pathname !== "/" || site.search || site.hash || site.username || site.password ||
    process.env.SEO_INDEXING !== "true" || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") ||
    !key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  throw new Error("Üretim alan adı, SEO_INDEXING ve IndexNow anahtarı gerekli.");
}
const file = process.argv[2];
if (!file) throw new Error("Kullanım: node --env-file=.env.local scripts/indexnow.mjs degisen-adresler.txt");
const paths = [...new Set((await readFile(file, "utf8")).split(/\r?\n/).map(line => line.trim()).filter(Boolean))];
const valid = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/;
if (!paths.length || paths.length > 10000 || paths.some(path => !valid.test(path) || /^\/(admin|personel|api|design-system|portfoy-demo)(\/|$)/.test(path))) {
  throw new Error("1–10.000 genel canonical yol girin. Her satırda tek yol olmalı.");
}
const keyLocation = new URL(`/${key}.txt`, site).href;
const proof = await fetch(keyLocation, { redirect: "error", signal: AbortSignal.timeout(10000) });
if (!proof.ok || (await proof.text()).trim() !== key) throw new Error("IndexNow alan adı doğrulama dosyası bulunamadı.");
const result = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: site.host, key, keyLocation, urlList: paths.map(path => new URL(path, site).href) }),
  signal: AbortSignal.timeout(15000),
});
if (![200, 202].includes(result.status)) throw new Error(`IndexNow HTTP ${result.status}`);
console.log(`${paths.length} adres için IndexNow HTTP ${result.status}.`);
