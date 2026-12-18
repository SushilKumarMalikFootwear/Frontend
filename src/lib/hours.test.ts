import { test } from "node:test";
import assert from "node:assert/strict";
import { openStatus, shopNow } from "./hours.ts";

const EVERY_DAY = "Open every day, 4:30 pm – 9:30 pm";
const WEEKEND = "Saturday, Sunday and national holidays, 11:00 am – 9:30 pm";
// day: 0 = Sunday … 6 = Saturday; minutes since midnight in shop time
const at = (day: number, h: number, m = 0) => ({ day, minutes: h * 60 + m });

test("an every-day shop is open inside its hours and closed outside", () => {
  assert.equal(openStatus(EVERY_DAY, at(2, 17)), "open");
  assert.equal(openStatus(EVERY_DAY, at(2, 16, 29)), "closed");
  assert.equal(openStatus(EVERY_DAY, at(2, 21, 30)), "closed");
});

test("a weekend shop is closed on weekdays and open on weekend hours", () => {
  assert.equal(openStatus(WEEKEND, at(3, 12)), "closed");
  assert.equal(openStatus(WEEKEND, at(6, 12)), "open");
  assert.equal(openStatus(WEEKEND, at(0, 10, 59)), "closed");
});

test("hours it can't read give no status", () => {
  assert.equal(openStatus("Call us for today's timings", at(1, 12)), null);
  assert.equal(openStatus(undefined, at(1, 12)), null);
});

test("shop time is India time, whatever the visitor's clock says", () => {
  // 2026-12-12 12:00 UTC is a Saturday, 17:30 in India.
  assert.deepEqual(shopNow(new Date("2026-12-12T12:00:00Z")), { day: 6, minutes: 17 * 60 + 30 });
  // 2026-12-12 20:00 UTC is already Sunday 01:30 in India.
  assert.deepEqual(shopNow(new Date("2026-12-12T20:00:00Z")), { day: 0, minutes: 90 });
});
