import { strict as assert } from "node:assert";
import { test } from "node:test";
import { csvFields, draftIdentifiers, escapeCsv, parsePropertyCsv } from "../src/features/admin/property-input.ts";

const header=csvFields.join(",");
const row='"Kıyı, daire",kiyi,REF-1,"Anlatım ""örnek""",10000000-0000-4000-a000-000000000001,20000000-0000-4000-a000-000000000001,Satılık,1900000,86';

test("CSV handles quotes and refuses duplicate or malformed rows",()=>{
  const result=parsePropertyCsv("\uFEFF"+header+"\r\n"+row);
  assert.ok("items" in result && result.items?.length===1);
  assert.equal(result.items[0].title,"Kıyı, daire");
  assert.match(parsePropertyCsv(header+"\n"+row+"\n"+row).error??"",/yinelenen/);
  assert.match(parsePropertyCsv(header+'\n"a').error??"",/tırnak/);
  assert.match(parsePropertyCsv(header+"\n"+row.replace(",1900000,",",-1,")).error??"",/geçersiz/);
});

test("CSV export defuses formula cells",()=>{
  assert.equal(escapeCsv("=1+1"), "\"'=1+1\"");
  assert.equal(escapeCsv('Metin "örnek"'), '"Metin ""örnek"""');
});

test("new listing identifiers use Turkish slugs and distinct references", () => {
  const first = draftIdentifiers("IŞIK, Çamlık ve Göl", "a8fb1f04-2260-4d5b-a439-12d5e2517524");
  const second = draftIdentifiers("IŞIK, Çamlık ve Göl", "09def1d3-2d42-4858-970a-8f928fb4a50e");
  assert.equal(first.slug, "isik-camlik-ve-gol-a8fb1f0422604d5b");
  assert.notEqual(first.reference, second.reference);
  assert.match(draftIdentifiers("🏠", "a8fb1f04-2260-4d5b-a439-12d5e2517524").slug, /^ilan-/);
  assert.ok(draftIdentifiers("a".repeat(160), "a8fb1f04-2260-4d5b-a439-12d5e2517524").slug.length <= 64);
});
