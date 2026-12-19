import { createRequire } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE || "playwright");
const { AxeBuilder } = require(process.env.AXE_PLAYWRIGHT_PACKAGE || "@axe-core/playwright");
const base = process.env.QA_ORIGIN || "http://127.0.0.1:3220";
const widths = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
const paths = ["/", "/gayrimenkul", "/bilgi-merkezi", "/bolgeler", "/iletisim", "/admin/login",
  "/gizlilik/aydinlatma", "/gizlilik/basvuru",
  ...(process.env.QA_PROPERTY ? [`/portfoy/${process.env.QA_PROPERTY}`] : []),
  ...(process.env.QA_GUIDE ? [`/rehber/${process.env.QA_GUIDE}`] : []),
  ...(process.env.QA_DISTRICT ? [`/bolgeler/${process.env.QA_DISTRICT}`] : [])];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const context = await browser.newContext({ reducedMotion: "reduce" });
const page = await context.newPage();
const issues = new Set();
page.on("pageerror", error => issues.add(error.message));
page.on("console", message => {
  if (message.type() === "error" && /Content Security Policy|hydrat|Minified React/i.test(message.text())) issues.add(message.text());
});
try {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200, path);
      assert.equal(await page.locator("h1").count(), 1, path);
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) issues.add(`${path} ${width}px overflow`);
      if ([390, 1440].includes(width)) {
        const audit = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
        for (const violation of audit.violations) issues.add(`${path} ${width}px ${violation.id} ${violation.nodes.map(node => node.target.join(" ")).join(", ")}`);
      }
    }
    console.log(`${width}px · ${paths.length} adres`);
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(base);
  await page.keyboard.press("Tab");
  assert.match(await page.evaluate(() => document.activeElement?.textContent || ""), /içeriğe/);
  const menu = page.locator(".sg-mobile-nav summary");
  await menu.click();
  assert.equal(await menu.evaluate(element => element.parentElement.open), true);
  await page.keyboard.press("Escape");
  assert.equal(await menu.evaluate(element => element.parentElement.open), false);
  assert.equal((await page.goto(base + "/gayrimenkul?sayfa=999")).status(), 404);
  assert.match(await page.locator("h1").textContent(), /bulunamadı/i);
  const admin = await page.request.get(base + "/admin", { maxRedirects: 0 });
  assert.match(admin.headers()["cache-control"], /no-store/);
  assert.match(admin.headers()["x-robots-tag"], /noindex/);
  assert.match(admin.headers()["content-security-policy"], /frame-ancestors 'none'/);
  await page.goto(base + "/iletisim");
  if (await page.getByRole("button", { name: /mesaj taslağı hazırla/i }).count()) {
    await page.getByLabel("Görüşme konusu").fill("Yerel QA");
    await page.getByLabel("Kısaca ihtiyacınız").fill("Görüşme taslağı");
    await page.getByRole("button", { name: /mesaj taslağı hazırla/i }).click();
    await page.getByLabel("Mesaj taslağınız").waitFor();
    assert.match(await page.getByLabel("Mesaj taslağınız").inputValue(), /Yerel QA/);
  }
  const otherOrigin = await page.request.post(base + "/api/staff/properties/ae000000-0000-4000-8000-000000000001/image",
    { headers: { origin: "https://example.test" } });
  assert.equal(otherOrigin.status(), 403);
  if (process.env.QA_PROPERTY) {
    await page.goto(base + `/portfoy/${process.env.QA_PROPERTY}`);
    const favorite = page.getByRole("button", { name: /favori/i }).first();
    await favorite.click();
    assert.equal(await favorite.getAttribute("aria-pressed"), "true");
    await page.reload();
    await page.waitForFunction(() => document.querySelector('button[aria-label^="Favori"][aria-pressed="true"]'));
    const detailPath = `/portfoy/${process.env.QA_PROPERTY}`;
    if (process.env.QA_WHATSAPP_TEST === "true") {
      assert.match(await page.getByRole("link", { name: /WhatsApp/i }).getAttribute("href"), /^https:\/\/wa.me\//);
    }
    const pdf = await page.request.get(base + detailPath + "/brosur");
    assert.equal(pdf.status(), 200);
    assert.match(pdf.headers()["content-type"], /application\/pdf/);
    assert.equal((await pdf.body()).subarray(0, 5).toString(), "%PDF-");

    if (process.env.QA_SECOND_PROPERTY) {
      await page.getByRole("button", { name: /^Karşılaştır:/ }).first().click();
      await page.goto(base + `/portfoy/${process.env.QA_SECOND_PROPERTY}`);
      await page.getByRole("button", { name: /^Karşılaştır:/ }).first().click();
      await page.getByRole("link", { name: "Karşılaştır (2)" }).click();
      await page.getByRole("table", { name: "Seçilen gayrimenkuller" }).waitFor();
    }

    if (process.env.QA_PAGINATION_TEST === "true") {
      await page.goto(base + "/gayrimenkul?tur=Daire");
      await page.getByRole("link", { name: "Sonraki sayfa" }).click();
      await page.waitForURL(/sayfa=2/);
      await page.getByRole("link", { name: "Önceki sayfa" }).waitFor();
    }
  }
  assert.deepEqual([...issues], []);
} finally {
  await browser.close();
}
