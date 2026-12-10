import { and, eq } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";
import * as s from "../db/schema";
import { SETTINGS } from "../../scripts/demo-data";
import { POLICIES, POLICY_VERSION } from "../../scripts/policies";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DB = MySql2Database<any>;

/** Old sample values that should be replaced by the real Oser Tours details. */
const PLACEHOLDERS = [
  "", "+20 100 000 0000", "+20 10 0000 0000", "hello@osertours.com",
  "https://instagram.com/osertours", "https://facebook.com/osertours",
  "Corniche El Nil, Luxor, Egypt", "Luxor Temple, Luxor, Egypt",
];
const CONTACT_KEYS = ["phone", "whatsapp", "email", "instagram", "facebook", "tiktok", "address", "mapQuery"];

/** Settings as shown on the site: sample contact values are swapped for the real ones. */
export function normalizeSettings(settings: Record<string, string>) {
  const out = { ...settings };
  for (const key of CONTACT_KEYS) if (PLACEHOLDERS.includes(out[key] ?? "")) out[key] = SETTINGS[key] ?? "";
  return out;
}

const MARKER = "upgrade.policies";

/**
 * One-off content upgrades for databases created by older versions:
 * real contact details, full policy texts, sample cookie page removed.
 * Real edits made in the dashboard are never overwritten.
 */
export async function runUpgrades(db: DB) {
  const [m] = await db.select().from(s.settings).where(eq(s.settings.key, MARKER));
  if (m?.value === POLICY_VERSION) return;

  for (const [key, value] of Object.entries(normalizeSettings(Object.fromEntries(
    (await db.select().from(s.settings)).map((r) => [r.key, r.value ?? ""]),
  )))) {
    if (!CONTACT_KEYS.includes(key)) continue;
    await db.insert(s.settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  }

  const pages = await db.select().from(s.sitePages);
  const isSample = (p: (typeof pages)[number]) => {
    const body = (p.i18n as Record<string, { body?: string }>)?.en?.body ?? "";
    return body.includes("[Sample policy");
  };
  for (const p of pages) if (p.slug === "cookies" && isSample(p)) await db.delete(s.sitePages).where(and(eq(s.sitePages.id, p.id)));
  for (const [i, pol] of POLICIES.entries()) {
    const row = pages.find((p) => p.slug === pol.slug);
    if (!row) await db.insert(s.sitePages).values({ slug: pol.slug, i18n: pol.i18n, inFooter: true, sort: i + 1, active: true });
    else if (isSample(row)) await db.update(s.sitePages).set({ i18n: pol.i18n }).where(eq(s.sitePages.id, row.id));
  }

  await db.insert(s.settings).values({ key: MARKER, value: POLICY_VERSION }).onDuplicateKeyUpdate({ set: { value: POLICY_VERSION } });
}
