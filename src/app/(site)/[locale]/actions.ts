"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { db, schema as s } from "@/db";

const BookingSchema = z.object({
  item: z.string().trim().min(1).max(160),
  name: z.string().trim().min(2).max(160),
  contact: z.string().trim().min(5).max(190),
  travelDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  guests: z.coerce.number().int().min(1).max(99).default(1),
  message: z.string().trim().max(2000).optional(),
  locale: z.string().max(5).default("en"),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

// Very small in-memory rate limit (per server instance) to slow down spam.
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const list = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 5;
}

export type BookingResult = { ok: true } | { ok: false; error: "invalid" | "rate" | "server" };

export async function createBooking(formData: FormData): Promise<BookingResult> {
  const parsed = BookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    // Honeypot filled → pretend it worked so bots don't retry.
    if (formData.get("website")) return { ok: true };
    return { ok: false, error: "invalid" };
  }
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooMany(ip)) return { ok: false, error: "rate" };

  const d = parsed.data;
  try {
    await db.insert(s.bookings).values({
      item: d.item,
      name: d.name,
      contact: d.contact,
      travelDate: d.travelDate || null,
      guests: d.guests,
      message: d.message || null,
      locale: d.locale,
    });
    return { ok: true };
  } catch (e) {
    console.error("createBooking failed", e);
    return { ok: false, error: "server" };
  }
}
