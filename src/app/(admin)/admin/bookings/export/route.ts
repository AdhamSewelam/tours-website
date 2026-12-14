import { desc, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { getSession } from "@/lib/admin";
import { BOOKING_STATUSES } from "@/lib/admin-constants";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => {
  const t = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export async function GET(req: Request) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const status = new URL(req.url).searchParams.get("status") ?? "";
  const where = (BOOKING_STATUSES as readonly string[]).includes(status)
    ? eq(s.bookings.status, status as (typeof BOOKING_STATUSES)[number])
    : undefined;
  const rows = await db.select().from(s.bookings).where(where).orderBy(desc(s.bookings.createdAt));
  const head = ["id", "received", "status", "name", "email", "phone", "contact", "item", "guests", "travel_date", "language", "message", "notes"];
  const lines = rows.map((b) =>
    [b.id, b.createdAt.toISOString(), b.status, b.name, b.email ?? "", b.phone ?? "", b.contact, b.item, b.guests, b.travelDate, b.locale, b.message, b.notes]
      .map(esc)
      .join(","),
  );
  // BOM so Excel opens Arabic/Chinese text correctly.
  const csv = "﻿" + [head.join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
