import assert from "node:assert/strict";
import test from "node:test";
import { crawlerRules } from "../src/lib/seo/crawlers.ts";
import { securityHeaders } from "../src/lib/security-headers.ts";

test("AI search is opt-in, preview is closed and training stays disallowed", () => {
  assert.deepEqual(crawlerRules(false, true), [{ userAgent: "*", disallow: "/" }]);
  assert.deepEqual(crawlerRules(true, false)[1], { userAgent: ["OAI-SearchBot", "PerplexityBot"], disallow: "/" });
  assert.deepEqual(crawlerRules(true, true)[1], { userAgent: ["OAI-SearchBot", "PerplexityBot"], allow: "/" });
  assert.deepEqual(crawlerRules(true, true)[2], { userAgent: ["GPTBot", "Google-Extended"], disallow: "/" });
});

test("production browser policy restricts framing and eval", () => {
  const csp = securityHeaders(true)[0].value;
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /form-action 'self'/);
  assert.doesNotMatch(csp, /unsafe-eval/);
});
