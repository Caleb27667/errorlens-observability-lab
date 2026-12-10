import test from "node:test";
import assert from "node:assert/strict";
import { detectCheckoutRegression, parseEvents, summarizeByRelease } from "../src/analyze.js";

const csv = [
  "event_id,occurred_at,user_id,session_id,release,platform,route,error_type,severity,resolved",
  "e1,2026-01-01T00:00:00Z,u1,s1,1.0.0,web,/checkout,PaymentError,critical,0",
  "e2,2026-01-01T00:01:00Z,u1,s2,1.0.0,web,/checkout,PaymentError,critical,1",
  "e3,2026-01-02T00:00:00Z,u2,s3,1.1.0,web,/checkout,PaymentError,critical,0",
  "e4,2026-01-02T00:01:00Z,u3,s4,1.1.0,web,/settings,TypeError,warning,1"
].join("\n");

test("parses event rows and boolean resolution state", () => {
  const events = parseEvents(csv);
  assert.equal(events.length, 4);
  assert.equal(events[0].resolved, false);
  assert.equal(events[1].resolved, true);
});

test("summarizes events and unique affected users by release", () => {
  const summaries = summarizeByRelease(parseEvents(csv));
  assert.deepEqual(summaries.map(s => [s.release, s.events, s.affectedUsers, s.checkoutPaymentErrors, s.checkoutPaymentUsers]), [
    ["1.0.0", 2, 1, 2, 1], ["1.1.0", 2, 2, 1, 1]
  ]);
});

test("detects absolute and percentage changes between the latest releases", () => {
  const regression = detectCheckoutRegression(summarizeByRelease(parseEvents(csv)));
  assert.equal(regression?.absoluteChange, -1);
  assert.equal(regression?.percentageChange, -50);
  assert.equal(regression?.increased, false);
});

test("rejects rows with missing columns", () => {
  assert.throws(() => parseEvents("event_id,release\ne1,1.0.0"), /Missing required CSV column/);
});
