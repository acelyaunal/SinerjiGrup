import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isDiscoverable, propertySpecs, type Property } from "../src/features/property/model.ts";
import { filterProperties, listingHref, parseCriteria } from "../src/features/property/search.ts";

const example: Property = {
  slug: "test-only", reference: "TEST", title: "Test fikstürü", kind: "land", deal: "Satılık",
  category: "Arsa", district: "Merkez", neighborhood: "İskele", price: 100, grossArea: 200, zoning: "Konut",
  status: "published", origin: "fixture", description: "", images: [], features: [], listedAt: "2026-01-01",
};

test("accepts empty filters and rejects malformed ranges or repeated values", () => {
  assert.equal(parseCriteria({ islem: "", min: "", mahalle: " " }).success, true);
  for (const query of [{ min: "200", max: "100" }, { min: "-1" }, { netMin: "50", netMax: "20" }, { ilce: "Başka ilçe" }, { islem: ["Satılık", "Kiralık"] }]) {
    assert.equal(parseCriteria(query).success, false);
  }
});

test("matches Turkish casing, inclusive ranges, zoning and category-specific fields", () => {
  const criteria = parseCriteria({ mahalle: "İSKELE", ilce: "Merkez", islem: "Satılık", tur: "Arsa", min: "100", max: "100", imar: "Konut", brutMin: "200" });
  assert.equal(criteria.success, true);
  assert.deepEqual(filterProperties([example], criteria.data), [example]);
  assert.deepEqual(filterProperties([example], { ...criteria.data, max: 99 }), []);
  assert.deepEqual(filterProperties([example], { ...criteria.data, netMin: 1 }), []);
  assert.equal(propertySpecs(example).some(([label]) => label === "Net alan"), false);
  assert.match(listingHref("/gayrimenkul", criteria.data, { sayfa: 2 }), /sayfa=2/);
});

test("publication excludes unverified fixtures and private lifecycle states", () => {
  assert.equal(isDiscoverable(example, false), false);
  assert.equal(isDiscoverable(example, true), true);
  const verified = { ...example, origin: "verified" } as const;
  for (const status of ["draft", "pending-verification", "archived"] as const) {
    assert.equal(isDiscoverable({ ...verified, status }, true), false);
  }
  for (const status of ["published", "reserved", "sold", "rented"] as const) {
    assert.equal(isDiscoverable({ ...verified, status }, false), true);
  }
});
