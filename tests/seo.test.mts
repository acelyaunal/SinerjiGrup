import assert from "node:assert/strict";
import test from "node:test";
import { basicPages, hubs, indexingEnabled, seoPath, trackingKey } from "../src/lib/seo/policy.ts";

import { listingSummary, listingTitle } from "../src/features/property/seo.ts";
import { checkPath, neighborhoodChecks } from "../src/features/insights/neighborhood-checks.ts";

test("indexing requires an explicit production opt-in, verified deployment type and absolute origin", () => {
  const production: NodeJS.ProcessEnv = { NODE_ENV: "production", SEO_INDEXING: "true", SITE_URL: "https://example.test" };
  assert.equal(indexingEnabled(production), true);
  assert.equal(indexingEnabled({ ...production, VERCEL_ENV: "preview" }), false);
  assert.equal(indexingEnabled({ ...production, SG_PROTECTED_PREVIEW: "true" }), false);
  assert.equal(indexingEnabled({ ...production, NODE_ENV: "development" }), false);
  assert.equal(indexingEnabled({ ...production, SEO_INDEXING: "false" }), false);
  assert.equal(indexingEnabled({ ...production, SITE_URL: "" }), false);
});

test("SEO paths are lowercase internal URLs with no trailing slash, encoded separators or query", () => {
  for (const path of ["/", "/bolgeler/merkez/ada", "/portfoy/sinop-merkez-3-1"]) assert.match(path, seoPath);
  for (const path of ["/Admin", "//example.test", "/portfoy/a/", "/rehber/a?b", "/rehber/%2e%2e", "/rehber/a--b"]) assert.doesNotMatch(path, seoPath);
  assert.match("utm_medium", trackingKey);
  assert.doesNotMatch("sayfa", trackingKey);
});

test("content hubs and neighborhood checklists have unique public paths without a database", () => {
  const paths = [...basicPages, ...hubs];
  assert.equal(new Set(paths).size, paths.length);
  for (const path of ["/hizmetler", "/bolgeler", "/bilgi-merkezi"]) assert.ok(hubs.includes(path));
  for (const entry of neighborhoodChecks) {
    assert.match(checkPath(entry.slug), seoPath);
    assert.ok(basicPages.includes(checkPath(entry.slug)));
    assert.ok(entry.sources.every(([, url]) => new URL(url).protocol === "https:"));
  }
});

test("property metadata keeps supplied locations and avoids broken words", () => {
  assert.equal(listingTitle({ title: "Sinop Merkez’de daire", district: "Merkez" }), "Sinop Merkez’de daire");
  assert.equal(listingTitle({ title: "Satılık arsa", district: "Gerze" }), "Satılık arsa · Sinop Gerze");
  assert.equal(listingSummary("  İki   oda.  "), "İki oda.");
  const first = "Sinop Merkez’de bulunan dairenin açık mutfağı ve salonu aynı balkona açılıyor. İki odası var.";
  assert.equal(listingSummary(first + " Daire".repeat(30)), first);
  const excerpt = listingSummary("Konut ".repeat(50));
  assert.ok(excerpt.endsWith("Konut…") && excerpt.length <= 160);
});
