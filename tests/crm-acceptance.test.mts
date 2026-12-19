import test from "node:test";
import assert from "node:assert/strict";
import { parseInquiryForm } from "../src/features/crm/public-input.ts";

test("public inquiry rejects honeypot and invalid form before sending an RPC", () => {
  const form = new FormData();
  form.set("name", "Local QA");
  form.set("message", "Synthetic request");
  form.set("version", "local-v1");
  assert.equal((parseInquiryForm(form) as { success: boolean }).success, false);
  form.set("phone", "+90 (500) 000-00-00");
  const valid = parseInquiryForm(form);
  assert.ok(valid !== "spam" && valid.success);
  assert.equal(valid.data.phone, "+905000000000");
  form.set("website", "synthetic honeypot");
  assert.equal(parseInquiryForm(form), "spam");
});
