import { strict as assert } from "node:assert";
import { test } from "node:test";
import { services, visibleServices } from "../src/features/corporate/services.ts";

test("a service without approval is visible only in preview", () => {
  const draft = services[0];
  const approved = {
    ...services[1],
    approval: { date: "2026-12-01", expertise: "Test verisi", source: "https://example.com/record" },
  };
  const catalog = [draft, approved];

  assert.deepEqual(visibleServices(false, catalog), [approved]);
  assert.deepEqual(visibleServices(true, catalog), catalog);
});
