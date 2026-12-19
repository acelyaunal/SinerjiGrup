import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { intakeProperties } from "../src/features/property/local-intake.ts";

test("each bundled listing has a unique address and complete WebP gallery", async () => {
  const slugs = new Set<string>();
  const references = new Set<string>();
  for (const { reference, slug, images } of intakeProperties) {
    assert.ok(!references.has(reference) && !slugs.has(slug), reference);
    references.add(reference);
    slugs.add(slug);
    assert.ok(images.length, slug);
    for (const { src, alt } of images) {
      assert.match(src, /^\/api\/yerel-portfoy\/\d+\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.equal(src.split("/")[3], reference);
      assert.ok(alt.trim(), src);
      const file = src.replace("/api/yerel-portfoy/", "data/ilanlar/") + ".webp";
      assert.equal((await sharp(file).metadata()).format, "webp", file);
    }
  }
});
