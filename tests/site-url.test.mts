import { strict as assert } from "node:assert";
import { test } from "node:test";
import { parseSiteUrl } from "../src/lib/validation/site-url.ts";

test("accepts an absent site URL for local builds", () => {
  assert.equal(parseSiteUrl(undefined), undefined);
  assert.equal(parseSiteUrl(" "), undefined);
});

test("normalizes a valid HTTPS origin", () => {
  assert.equal(parseSiteUrl(" https://example.com ")?.href, "https://example.com/");
});

test("rejects invalid origins without exposing the supplied value", () => {
  for (const value of [
    "http://example.com",
    "ftp://example.com",
    "https://example.com/path",
    "https://example.com/?query",
    "https://example.com/#hash",
    "https://user:secret@example.com",
    "example.com",
  ]) {
    assert.throws(() => parseSiteUrl(value), { message: "SITE_URL, HTTPS kullanan bir kök adres olmalıdır." });
  }
});
