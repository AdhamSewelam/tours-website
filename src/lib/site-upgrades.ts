import { and, eq } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";
import * as s from "../db/schema";
import { SETTINGS, PACKAGES, EXPERIENCES, EXTRAS, GALLERY, FAQS, POSTS } from "../../scripts/demo-data";
import { CONTENT_TRANSLATIONS } from "../../scripts/content-translations";
import { POLICIES, POLICY_VERSION } from "../../scripts/policies";
import TRANSLATIONS from "../../scripts/seed-data/translations.json";
import NAV_V1 from "../../scripts/seed-data/nav-v1.json";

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
  await upgradeContactsAndPolicies(db);
  await addContentTranslations(db);
  await renameNavLabels(db);
}

/** "Packages"/"Experiences" → "Multi-day tours"/"Day tours & experiences", only where the old default text is still in use. */
async function renameNavLabels(db: DB) {
  const marker = "upgrade.navLabels";
  const [m] = await db.select().from(s.settings).where(eq(s.settings.key, marker));
  if (m?.value === "1") return;
  const all = TRANSLATIONS as Record<string, Record<string, string>>;
  const old = NAV_V1 as Record<string, Record<string, string | null>>;
  for (const key of Object.keys(old)) {
    for (const [locale, oldValue] of Object.entries(old[key])) {
      const next = all[locale]?.[key];
      if (!next || !oldValue) continue;
      await db.update(s.content).set({ value: next })
        .where(and(eq(s.content.key, key), eq(s.content.locale, locale), eq(s.content.value, oldValue)));
    }
  }
  await db.insert(s.settings).values({ key: marker, value: "1" }).onDuplicateKeyUpdate({ set: { value: "1" } });
}

async function upgradeContactsAndPolicies(db: DB) {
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

/* ---------------- Translations of the demo content ---------------- */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const LANGS_MARKER = "upgrade.contentLangs";
const LANGS_VERSION = () => Object.keys(CONTENT_TRANSLATIONS).sort().join(",");
const same = (a?: string, b?: string) => !!a && !!b && a.trim() === b.trim();

/**
 * Adds the translated texts to the packages, experiences, extras, gallery, FAQ,
 * guides and policies already in the database. Only fills languages that are
 * still empty, and only on records whose English text is still the demo text,
 * so nothing the client wrote is replaced.
 */
async function addContentTranslations(db: DB) {
  const version = LANGS_VERSION();
  const [m] = await db.select().from(s.settings).where(eq(s.settings.key, LANGS_MARKER));
  if (m?.value === version) return;
  const langs = Object.keys(CONTENT_TRANSLATIONS);
  const empty = (o: Any, l: string) => !o?.[l] || (typeof o[l] === "object" && !Array.isArray(o[l]) && !Object.values(o[l]).some(Boolean)) || (Array.isArray(o[l]) && !o[l].length);

  for (const row of await db.select().from(s.packages)) {
    const demo = (PACKAGES as Any[]).find((p) => p.slug === row.slug);
    if (!demo || !same((row.i18n as Any)?.en?.name, demo.i18n.en.name)) continue;
    const i18n: Any = { ...(row.i18n as Any) }, inc: Any = { ...(row.inclusions as Any) }, exc: Any = { ...(row.excluded as Any) }, itin: Any = { ...(row.itinerary as Any) };
    let changed = false;
    for (const l of langs) {
      if (empty(i18n, l) && demo.i18n[l]) { i18n[l] = demo.i18n[l]; changed = true; }
      if (empty(inc, l) && demo.inclusions[l]) { inc[l] = demo.inclusions[l]; changed = true; }
      if (empty(exc, l) && demo.excluded[l]) { exc[l] = demo.excluded[l]; changed = true; }
      if (empty(itin, l) && demo.itinerary[l]) { itin[l] = demo.itinerary[l]; changed = true; }
    }
    if (changed) await db.update(s.packages).set({ i18n, inclusions: inc, excluded: exc, itinerary: itin }).where(eq(s.packages.id, row.id));
  }

  for (const row of await db.select().from(s.experiences)) {
    const demo = (EXPERIENCES as Any[]).find((e) => e.slug === row.slug);
    if (!demo || !same((row.i18n as Any)?.en?.title, demo.i18n.en.title)) continue;
    const i18n: Any = { ...(row.i18n as Any) }, hl: Any = { ...(row.highlights as Any) };
    let changed = false;
    for (const l of langs) {
      if (empty(i18n, l) && demo.i18n[l]) { i18n[l] = demo.i18n[l]; changed = true; }
      if (empty(hl, l) && demo.highlights[l]) { hl[l] = demo.highlights[l]; changed = true; }
    }
    if (changed) await db.update(s.experiences).set({ i18n, highlights: hl }).where(eq(s.experiences.id, row.id));
  }

  const fill = async (rows: Any[], findDemo: (r: Any) => Any, update: (id: number, i18n: Any) => Promise<unknown>) => {
    for (const row of rows) {
      const demo = findDemo(row);
      if (!demo) continue;
      const i18n: Any = { ...row.i18n };
      let changed = false;
      for (const l of langs) if (empty(i18n, l) && demo[l]) { i18n[l] = demo[l]; changed = true; }
      if (changed) await update(row.id, i18n);
    }
  };
  await fill(await db.select().from(s.extras), (r) => (EXTRAS as Any[]).find((x) => same(x.i18n.en.title, r.i18n?.en?.title))?.i18n, (id, i18n) => db.update(s.extras).set({ i18n }).where(eq(s.extras.id, id)));
  await fill(await db.select().from(s.gallery), (r) => (GALLERY as Any[]).find((g) => same(g[2].en.caption, r.i18n?.en?.caption))?.[2], (id, i18n) => db.update(s.gallery).set({ i18n }).where(eq(s.gallery.id, id)));
  await fill(await db.select().from(s.faqs), (r) => (FAQS as Any[]).find((f) => same(f.en.question, r.i18n?.en?.question)), (id, i18n) => db.update(s.faqs).set({ i18n }).where(eq(s.faqs.id, id)));
  await fill(await db.select().from(s.posts), (r) => (POSTS as Any[]).find((p) => p.slug === r.slug && same(p.i18n.en.title, r.i18n?.en?.title))?.i18n, (id, i18n) => db.update(s.posts).set({ i18n }).where(eq(s.posts.id, id)));
  await fill(await db.select().from(s.sitePages), (r) => (POLICIES as Any[]).find((p) => p.slug === r.slug && same(p.i18n.en.title, r.i18n?.en?.title))?.i18n, (id, i18n) => db.update(s.sitePages).set({ i18n }).where(eq(s.sitePages.id, id)));

  await db.insert(s.settings).values({ key: LANGS_MARKER, value: version }).onDuplicateKeyUpdate({ set: { value: version } });
}
