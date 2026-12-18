"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { db, schema as s } from "@/db";
import { getSite, formatPrice } from "@/lib/data";
import { getPayPalConfig, newPayToken } from "@/lib/paypal";
import { dateOpen } from "@/lib/availability";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

const BookingSchema = z.object({
  item: z.string().trim().min(1).max(160),
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().max(190).email(),
  phoneCountry: z.string().trim().regex(/^[A-Z]{2}$/),
  phoneNumber: z.string().trim().min(4).max(30),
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

export type BookingResult = { ok: true; payUrl?: string; amount?: string } | { ok: false; error: "invalid" | "rate" | "server" | "phone" | "date" };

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
  // Phone in international format (+201001234567); the leading 0 of local numbers is handled.
  const phoneObj = parsePhoneNumberFromString(d.phoneNumber, d.phoneCountry as CountryCode);
  if (!phoneObj || !phoneObj.isPossible()) return { ok: false, error: "phone" };
  const phone = phoneObj.number;
  if (d.travelDate && !(await dateOpen(d.item, d.travelDate, d.guests).catch(() => true))) return { ok: false, error: "date" };
  try {
    const deposit = await depositFor(d.item, d.guests).catch(() => null);
    const payToken = deposit ? newPayToken() : null;
    await db.insert(s.bookings).values({
      item: d.item,
      name: d.name,
      contact: d.email,
      email: d.email.toLowerCase(),
      phone,
      travelDate: d.travelDate || null,
      guests: d.guests,
      message: d.message || null,
      locale: d.locale,
      ...(deposit && payToken ? { amountDue: deposit.amount.toFixed(2), currency: deposit.currency, payToken } : {}),
    });
    if (deposit && payToken)
      return { ok: true, payUrl: `/${d.locale}/pay/${payToken}`, amount: formatPrice(deposit.amount, deposit.currency, d.locale) ?? undefined };
    return { ok: true };
  } catch (e) {
    console.error("createBooking failed", e);
    return { ok: false, error: "server" };
  }
}

/** Deposit for "Pay deposit now": price × guests × deposit %, when PayPal is on and the item has a price. */
async function depositFor(item: string, guests: number) {
  const pp = await getPayPalConfig();
  if (pp.mode === "off") return null;
  const site = await getSite();
  if (site.settings.payOnBooking === "0") return null;
  const pkg = site.packages.find((p) => p.slug === item);
  const exp = site.experiences.find((e) => e.slug === item);
  const price = Number(pkg?.priceFrom ?? exp?.priceFrom ?? (item === "hot-air-balloon" ? site.settings.balloonPrice : 0));
  if (!price || price <= 0) return null;
  const pct = Math.min(100, Math.max(1, Number(site.settings.depositPercent) || 20));
  const amount = Math.round(price * guests * pct) / 100;
  return { amount, currency: (pkg?.currency || site.settings.currency || "USD").toUpperCase() };
}
