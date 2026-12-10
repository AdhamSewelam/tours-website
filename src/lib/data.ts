import "server-only";
import { unstable_cache } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { DEFAULT_LOCALE } from "./i18n";
import { normalizeSettings, runUpgrades } from "./site-upgrades";

export const SITE_TAG = "site";

export type Settings = Record<string, string>;

async function loadSettings(): Promise<Settings> {
  const rows = await db.select().from(s.settings);
  return normalizeSettings(Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""])));
}

// Bring older databases up to date once per server start (contacts, policies).
let upgraded: Promise<void> | null = null;
function ensureUpgraded() {
  upgraded ??= runUpgrades(db).catch((e) => {
    console.error("Content upgrade failed", e);
    upgraded = null;
  });
  return upgraded;
}

/** All UI texts as { locale: { key: value } }. */
async function loadContent(): Promise<Record<string, Record<string, string>>> {
  const rows = await db.select().from(s.content);
  const out: Record<string, Record<string, string>> = {};
  for (const r of rows) (out[r.locale] ??= {})[r.key] = r.value;
  return out;
}

async function loadSite() {
  await ensureUpgraded();
  const [settings, content, packages, experiences, extras, gallery, faqs, posts, pages] = await Promise.all([
    loadSettings(),
    loadContent(),
    db.select().from(s.packages).where(eq(s.packages.active, true)).orderBy(asc(s.packages.sort), asc(s.packages.id)),
    db.select().from(s.experiences).where(eq(s.experiences.active, true)).orderBy(asc(s.experiences.sort), asc(s.experiences.id)),
    db.select().from(s.extras).where(eq(s.extras.active, true)).orderBy(asc(s.extras.sort), asc(s.extras.id)),
    db.select().from(s.gallery).where(eq(s.gallery.active, true)).orderBy(asc(s.gallery.sort), asc(s.gallery.id)),
    db.select().from(s.faqs).where(eq(s.faqs.active, true)).orderBy(asc(s.faqs.sort), asc(s.faqs.id)),
    db.select().from(s.posts).where(eq(s.posts.status, "published")).orderBy(desc(s.posts.publishedAt), desc(s.posts.id)),
    db.select().from(s.sitePages).where(eq(s.sitePages.active, true)).orderBy(asc(s.sitePages.sort), asc(s.sitePages.id)),
  ]);
  return {
    settings,
    content,
    // decimals come back as strings; keep them that way for display
    packages,
    experiences,
    extras,
    gallery,
    faqs,
    pages: pages.map((p) => ({ ...p, updatedAt: new Date(p.updatedAt).toISOString() })),
    // unstable_cache serialises to JSON, so keep dates as ISO strings
    posts: posts.map((p) => ({ ...p, publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null, updatedAt: new Date(p.updatedAt).toISOString() })),
  };
}

/** Cached for 1 minute; every dashboard save calls revalidateTag(SITE_TAG). */
export const getSite = unstable_cache(loadSite, ["site-data-v2"], { tags: [SITE_TAG], revalidate: 60 });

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

/** Absolute site URL for sitemaps and social previews. */
export function siteUrl() {
  return (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, "");
}

export function formatDate(iso: string | null, locale: string) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : locale, { dateStyle: "long" }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}
