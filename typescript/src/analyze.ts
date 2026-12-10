import { readFile } from "node:fs/promises";

export interface ErrorEvent {
  eventId: string;
  occurredAt: string;
  userId: string;
  sessionId: string;
  release: string;
  platform: string;
  route: string;
  errorType: string;
  severity: string;
  resolved: boolean;
}

export interface ReleaseSummary {
  release: string;
  events: number;
  affectedUsers: number;
  checkoutPaymentErrors: number;
  checkoutPaymentUsers: number;
}

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"' && line[i + 1] === '"' && quoted) {
      value += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      values.push(value);
      value = "";
    } else {
      value += char;
    }
  }
  values.push(value);
  return values;
}

export function parseEvents(csv: string): ErrorEvent[] {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  const index = (name: string) => headers.indexOf(name);
  const required = ["event_id", "occurred_at", "user_id", "session_id", "release", "platform", "route", "error_type", "severity", "resolved"];
  for (const name of required) {
    if (index(name) < 0) throw new Error(`Missing required CSV column: ${name}`);
  }
  return lines.slice(1).filter(Boolean).map((line, row) => {
    const cells = parseCsvLine(line);
    if (cells.length !== headers.length) throw new Error(`Invalid CSV row ${row + 2}: expected ${headers.length} columns, received ${cells.length}`);
    const get = (name: string) => cells[index(name)];
    if (!get("event_id") || !get("release") || !get("user_id")) throw new Error(`Missing required value on CSV row ${row + 2}`);
    return {
      eventId: get("event_id"), occurredAt: get("occurred_at"), userId: get("user_id"),
      sessionId: get("session_id"), release: get("release"), platform: get("platform"),
      route: get("route"), errorType: get("error_type"), severity: get("severity"),
      resolved: get("resolved") === "1" || get("resolved").toLowerCase() === "true"
    };
  });
}

export function summarizeByRelease(events: ErrorEvent[]): ReleaseSummary[] {
  const grouped = new Map<string, ErrorEvent[]>();
  for (const event of events) grouped.set(event.release, [...(grouped.get(event.release) ?? []), event]);
  return [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([release, rows]) => {
    const checkout = rows.filter(e => e.route === "/checkout" && e.errorType === "PaymentError");
    return {
      release, events: rows.length,
      affectedUsers: new Set(rows.map(e => e.userId)).size,
      checkoutPaymentErrors: checkout.length,
      checkoutPaymentUsers: new Set(checkout.map(e => e.userId)).size
    };
  });
}

export function detectCheckoutRegression(summaries: ReleaseSummary[]) {
  if (summaries.length < 2) return null;
  const previous = summaries[summaries.length - 2];
  const current = summaries[summaries.length - 1];
  const change = current.checkoutPaymentErrors - previous.checkoutPaymentErrors;
  const percentageChange = previous.checkoutPaymentErrors === 0
    ? null
    : Number(((change / previous.checkoutPaymentErrors) * 100).toFixed(1));
  return {
    fromRelease: previous.release,
    toRelease: current.release,
    previousErrors: previous.checkoutPaymentErrors,
    currentErrors: current.checkoutPaymentErrors,
    absoluteChange: change,
    percentageChange,
    increased: change > 0
  };
}

export async function loadEvents(filePath: string): Promise<ErrorEvent[]> {
  return parseEvents(await readFile(filePath, "utf8"));
}