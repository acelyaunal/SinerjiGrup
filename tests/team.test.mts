import assert from "node:assert/strict";
import test from "node:test";
import { founderSlug, personPath, teamEdition, teamProfile } from "../src/features/team/model.ts";

test("founder profiles share the existing canonical path", () => {
  assert.equal(personPath(founderSlug), "/kurumsal/kurucumuz");
  assert.equal(personPath("example-profile"), "/kurumsal/kadromuz/example-profile");
});

test("team validates approved public fields without accepting private document paths", () => {
  assert.equal(teamEdition.parse({ title:"Local Test" }).active, false);
  assert.equal(teamEdition.safeParse({ title:"Local Test", portrait:"/private/test.webp" }).success, false);
  assert.equal(teamProfile.safeParse({ slug:"test", name:"Local Test", title:"Test Role", bio:"A sufficiently long paragraph for a synthetic profile.", updatedAt:"2026-12-02T12:00:00+00:00", privateNote:"private" }).success, false);
});
