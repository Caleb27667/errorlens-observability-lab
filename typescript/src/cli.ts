import { resolve } from "node:path";
import { detectCheckoutRegression, loadEvents, summarizeByRelease } from "./analyze.js";

const csvPath = resolve(process.cwd(), "data/error_events.csv");
const events = await loadEvents(csvPath);
const releases = summarizeByRelease(events);
const regression = detectCheckoutRegression(releases);

console.log(`Loaded ${events.length} synthetic error events across ${releases.length} releases.\n`);
console.table(releases);
if (regression) {
  const direction = regression.increased ? "increased" : "decreased";
  const percent = regression.percentageChange === null ? "not calculable (zero baseline)" : `${Math.abs(regression.percentageChange)}%`;
  console.log(`Checkout PaymentError count ${direction} from ${regression.fromRelease} to ${regression.toRelease}: ${regression.previousErrors} → ${regression.currentErrors} (${percent}).`);
}
console.log("\nInterpretation note: event counts are not error rates; this dataset has no session denominator.");
