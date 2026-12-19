import { strict as assert } from "node:assert";
import { test } from "node:test";
import { appointmentCalendar,istanbulDate } from "../src/features/crm/model.ts";

test("validates calendar dates and translates Istanbul time to UTC",()=>{
  assert.equal(istanbulDate("2026-12-01T10:30"),"2026-12-01T07:30:00.000Z");
  assert.equal(istanbulDate("2026-02-31T12:00"),undefined);
  assert.equal(istanbulDate(""),undefined);
});

test("calendar export preserves times and excludes customer information",()=>{
  const result=appointmentCalendar({id:"test-record",starts_at:"2026-12-01T07:30:00.000Z",ends_at:"2026-12-01T08:30:00.000Z",state:"cancelled"},new Date("2026-12-01T00:00:00Z"));
  assert.match(result,/DTSTART:20261201T073000Z\r\nDTEND:20261201T083000Z/);
  assert.match(result,/STATUS:CANCELLED/);
  assert.doesNotMatch(result,/ATTENDEE|ORGANIZER|CONTACT/);
});
