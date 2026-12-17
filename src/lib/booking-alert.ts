import "server-only";
import { and, eq, gt, count, max } from "drizzle-orm";
import { db, schema as s } from "@/db";

/** Each dashboard user has their own "last booking I saw" marker. */
const key = (uid: number) => `bookingsSeen.${uid}`;

async function lastSeen(uid: number) {
  const [row] = await db.select({ v: s.settings.value }).from(s.settings).where(eq(s.settings.key, key(uid)));
  return Number(row?.v) || 0;
}

/** New bookings this user hasn't opened the Bookings section for yet. */
export async function unseenBookings(uid: number) {
  const seen = await lastSeen(uid);
  const [{ n }] = await db
    .select({ n: count() })
    .from(s.bookings)
    .where(and(gt(s.bookings.id, seen), eq(s.bookings.status, "new")));
  return Number(n);
}

/** Called when the user opens Bookings: everything up to now counts as seen. */
export async function markBookingsSeen(uid: number) {
  const [{ top }] = await db.select({ top: max(s.bookings.id) }).from(s.bookings);
  const v = String(top ?? 0);
  if (Number(v) <= (await lastSeen(uid))) return;
  await db.insert(s.settings).values({ key: key(uid), value: v }).onDuplicateKeyUpdate({ set: { value: v } });
}
