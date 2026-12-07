import "server-only";
import { unstable_cache } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { DEFAULT_LOCALE } from "./i18n";

export const SITE_TAG = "site";

export type Settings = Record<string, string>;

async function loadSettings(): Promise<Settings> {
  const rows = await db.select().from(s.settings);
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

/** All UI texts as { locale: { key: value } }. */
async function loadContent(): Promise<Record<string, Record<string, string>>> {
  const rows = await db.select().from(s.content);
  const out: Record<string, Record<string, string>> = {};
  for (const r of rows) (out[r.locale] ??= {})[r.key] = r.value;
  return out;
}

async function loadSite() {
  const [settings, content, packages, experiences, extras, gallery] = await Promise.all([
    loadSettings(),
    loadContent(),
    db.select().from(s.packages).where(eq(s.packages.active, true)).orderBy(asc(s.packages.sort), asc(s.packages.id)),
    db.select().from(s.experiences).where(eq(s.experiences.active, true)).orderBy(asc(s.experiences.sort), asc(s.experiences.id)),
    db.select().from(s.extras).where(eq(s.extras.active, true)).orderBy(asc(s.extras.sort), asc(s.extras.id)),
    db.select().from(s.gallery).where(eq(s.gallery.active, true)).orderBy(asc(s.gallery.sort), asc(s.gallery.id)),
  ]);
  return {
    settings,
    content,
    // decimals come back as strings; keep them that way for display
    packages,
    experiences,
    extras,
    gallery,
  };
}

/** Cached for 5 minutes; every dashboard save calls revalidateTag(SITE_TAG). */
export const getSite = unstable_cache(loadSite, ["site-data"], { tags: [SITE_TAG], revalidate: 300 });

export type SiteData = Awaited<ReturnType<typeof loadSite>>;

/** Translator for UI texts with English fallback. */
export function makeT(content: SiteData["content"], locale: string) {
  const cur = content[locale] ?? {};
  const en = content[DEFAULT_LOCALE] ?? {};
  return (key: string) => cur[key] ?? en[key] ?? key;
}

export function formatPrice(value: string | number | null | undefined, currency = "USD", locale = "en") {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : locale, {
      style: "currency",
      currency,
      maximumFractionDigits: n % 1 ? 2 : 0,
    }).format(n);
  } catch {
    return `${currency} ${n}`;
  }
}
