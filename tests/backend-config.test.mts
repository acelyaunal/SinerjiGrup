import { isPropertyMp4 } from "../src/lib/imagekit/mp4.ts";
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { imagekitAsset, imagekitResponsive } from "../src/lib/imagekit/delivery.ts";
import { supabaseConfig } from "../src/lib/supabase/config.ts";

test("rejects a privileged Supabase key, partial configuration and nonlocal HTTP", () => {
  const oldUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const oldKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_secret_test_only_not_a_key";
    assert.throws(supabaseConfig, /yayımlanabilir anahtar/);
    const payload = (role: string) => Buffer.from(JSON.stringify({ role })).toString("base64url");
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = `header.${payload("service_role")}.signature`;
    assert.throws(supabaseConfig);
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = `header.${payload("anon")}.signature`;
    assert.equal(supabaseConfig()?.url, "http://127.0.0.1:54321");
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://example.test";
    assert.throws(supabaseConfig);
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    assert.throws(supabaseConfig);
  } finally {
    if (oldUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = oldUrl;
    if (oldKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = oldKey;
  }
});

test("builds responsive ImageKit URLs for reviewed public paths only", () => {
  const base = "https://images.example.test/site/";
  const path = "/public/properties/30000000-0000-4000-a000-000000000003/approved.webp";
  const src = imagekitAsset(path, base);
  assert.equal(src, `https://images.example.test/site${path}`);
  const variants = imagekitResponsive(src!, base);
  assert.match(variants?.srcSet ?? "", /f-auto 240w/);
  assert.match(variants?.srcSet ?? "", /q-86/);
  assert.match(variants?.srcSet ?? "", /2200w/);
  assert.equal(imagekitAsset(path.replace("/public", "/staging"), base), undefined);
  assert.equal(imagekitAsset(path.replace("approved", "../approved"), base), undefined);
  assert.equal(imagekitResponsive(src!.replace("images.example.test", "other.example.test"), base), undefined);
});

test("checks MP4 boundaries before uploading a draft video", () => {
  const box = (type: string, payload: string) => {
    const data = Buffer.alloc(8 + payload.length);
    data.writeUInt32BE(data.length);
    data.write(type, 4);
    data.write(payload, 8);
    return data;
  };
  const file = Buffer.concat([box("ftyp", "isom0000"), box("moov", "metadata"), box("mdat", "frame")]);
  assert.equal(isPropertyMp4(file), true);
  assert.equal(isPropertyMp4(file.subarray(0, file.length - 1)), false);
  assert.equal(isPropertyMp4(Buffer.from("not an mp4 file")), false);
});
