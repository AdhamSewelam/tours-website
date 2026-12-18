import "server-only";
import { and, eq, ne, inArray, sum } from "drizzle-orm";
import { db, schema as s } from "@/db";

/** "2027-01-10", "2027-01-10 to 2027-01-15", "2027-01-10 - 2027-01-15", one per line or comma-separated. */
export function parseClosedDates(text: string) {
  const out: [string, string][] = [];
  for (const raw of (text || "").split(/[\n,;]+/)) {
    const m = raw.match(/(\d{4}-\d{2}-\d{2})(?:\s*(?:to|-|–|\.\.)\s*(\d{4}-\d{2}-\d{2}))?/);
    if (m) out.push(m[2] && m[2] < m[1] ? [m[2], m[1]] : [m[1], m[2] ?? m[1]]);
  }
  return out;
}

function todayCairo() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

/** False when the date is in the past, closed in Settings, or the trip is already full that day. */
export async function dateOpen(item: string, date: string, guests: number) {
  if (date < todayCairo()) return false;
  const rows = await db.select().from(s.settings).where(inArray(s.settings.key, ["closedDates", "maxGuestsPerDay"]));
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""]));
  if (parseClosedDates(v.closedDates).some(([a, b]) => date >= a && date <= b)) return false;
  const max = Number(v.maxGuestsPerDay) || 0;
  if (max > 0 && item !== "enquiry") {
    const [{ n }] = await db
      .select({ n: sum(s.bookings.guests) })
      .from(s.bookings)
      .where(and(eq(s.bookings.item, item), eq(s.bookings.travelDate, date), ne(s.bookings.status, "cancelled")));
    if (Number(n ?? 0) + guests > max) return false;
  }
  return true;
}
