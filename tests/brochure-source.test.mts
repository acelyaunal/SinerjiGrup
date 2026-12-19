import test from "node:test";
import assert from "node:assert/strict";
import { approvedBrochureImage } from "../src/lib/imagekit/brochure-source.ts";

test("PDF accepts only the configured public ImageKit tenant", () => {
  const path = "/public/properties/7c000000-0000-4000-8000-000000000001/gallery/a.webp";
  const cdn = "https://ik.imagekit.io/company";
  assert.equal(approvedBrochureImage(cdn + path, cdn)?.href, cdn + path);
  for (const src of ["http://127.0.0.1/a.jpg", "https://ik.imagekit.io/other" + path,
    cdn + "/private/properties/a.webp", cdn + path + "?redirect=x", cdn + path + "#fragment",
    "https://ik.imagekit.io.example.org/company" + path, "https://ik.imagekit.io:444/company" + path]) {
    assert.equal(approvedBrochureImage(src, cdn), undefined);
  }
});

import { reconcilePrivateMedia } from "../src/lib/imagekit/reconcile.ts";

test("media reconciliation reports staging discrepancies only", () => {
  const staged = "/staging/properties/71000000-0000-4000-a000-000000000001/71000000-0000-4000-a000-000000000002.webp";
  const orphan = { fileId: "unregistered", filePath: staged };
  const missing = { provider_id: "missing", storage_path: staged };
  assert.deepEqual(reconcilePrivateMedia([orphan, { fileId: "public", filePath: "/public/properties/other.webp" }], [missing]),
    { unregistered: [orphan], missingAtProvider: [missing] });
});

import QRCode from "qrcode";

test("the brochure QR encoder emits a PNG for a canonical property link", async () => {
  const image = await QRCode.toBuffer("https://example.test/portfoy/test-inventory", { width: 160, margin: 3 });
  assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
});
