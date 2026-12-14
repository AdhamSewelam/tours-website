import "server-only";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";

/**
 * PayPal Checkout (REST API v2). Settings come from Dashboard → Payments,
 * or from the env vars PAYPAL_MODE / PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET (these win).
 * mode: "off" (no online payment), "sandbox" (test money) or "live".
 */
export type PayPalConfig = { mode: "off" | "sandbox" | "live"; clientId: string; secret: string; currency: string };

export async function getPayPalConfig(): Promise<PayPalConfig> {
  const rows = await db.select().from(s.settings);
  const set = Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""]));
  const mode = (process.env.PAYPAL_MODE || set.paypalMode || "off") as PayPalConfig["mode"];
  const clientId = process.env.PAYPAL_CLIENT_ID || set.paypalClientId || "";
  const secret = process.env.PAYPAL_CLIENT_SECRET || set.paypalSecret || "";
  const currency = (set.currency || "USD").toUpperCase();
  const ok = (mode === "sandbox" || mode === "live") && clientId && secret;
  return { mode: ok ? mode : "off", clientId, secret, currency };
}

const apiBase = (mode: PayPalConfig["mode"]) => (mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com");

async function accessToken(c: PayPalConfig) {
  const res = await fetch(`${apiBase(c.mode)}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${c.clientId}:${c.secret}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal auth failed (${res.status})`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function call<T>(c: PayPalConfig, path: string, body?: unknown, requestId?: string): Promise<T> {
  const res = await fetch(`${apiBase(c.mode)}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await accessToken(c)}`,
      "Content-Type": "application/json",
      ...(requestId ? { "PayPal-Request-Id": requestId } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(`PayPal error ${res.status}`), { data });
  return data as T;
}

/** The booking that belongs to a payment link, or null. */
export async function bookingByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(token)) return null;
  const [b] = await db.select().from(s.bookings).where(eq(s.bookings.payToken, token));
  return b ?? null;
}

export async function createOrder(token: string) {
  const c = await getPayPalConfig();
  if (c.mode === "off") throw new Error("PayPal is not set up");
  const b = await bookingByToken(token);
  if (!b || !b.amountDue || Number(b.amountDue) <= 0) throw new Error("Nothing to pay");
  if (b.paymentStatus === "paid") throw new Error("Already paid");
  const order = await call<{ id: string }>(c, "/v2/checkout/orders", {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: `booking-${b.id}`,
        custom_id: String(b.id),
        description: `Booking #${b.id}: ${b.item}`.slice(0, 127),
        amount: { currency_code: b.currency || c.currency, value: Number(b.amountDue).toFixed(2) },
      },
    ],
  }, `create-${b.id}-${token}-${Date.now()}`);
  await db.update(s.bookings).set({ paypalOrderId: order.id }).where(eq(s.bookings.id, b.id));
  return order.id;
}

type Capture = {
  status: string;
  payer?: { email_address?: string };
  purchase_units?: { payments?: { captures?: { id: string; status: string; amount: { value: string; currency_code: string } }[] } }[];
};

export async function captureOrder(token: string, orderId: string) {
  const c = await getPayPalConfig();
  const b = await bookingByToken(token);
  if (!b || b.paypalOrderId !== orderId) throw new Error("Order does not match this booking");
  if (b.paymentStatus === "paid") return { ok: true as const };
  const r = await call<Capture>(c, `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, undefined, `capture-${orderId}`);
  const cap = r.purchase_units?.[0]?.payments?.captures?.[0];
  if (r.status !== "COMPLETED" || !cap || cap.status !== "COMPLETED") throw new Error(`Payment not completed (${cap?.status ?? r.status})`);
  await db
    .update(s.bookings)
    .set({
      paymentStatus: "paid",
      paidAmount: cap.amount.value,
      paypalCaptureId: cap.id,
      payerEmail: r.payer?.email_address?.slice(0, 190) ?? null,
      paidAt: new Date().toISOString().slice(0, 19).replace("T", " "),
      status: b.status === "new" || b.status === "contacted" ? "confirmed" : b.status,
    })
    .where(eq(s.bookings.id, b.id));
  return { ok: true as const };
}

/** Random, unguessable token for a payment link. */
export function newPayToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return Buffer.from(bytes).toString("base64url");
}
