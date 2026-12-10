import { sql } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";
import * as s from "../src/db/schema";
import { PACKAGES, EXPERIENCES, EXTRAS, GALLERY, FAQS, POSTS, SITE_PAGES, SETTINGS, CONTENT } from "./demo-data";

type DB = MySql2Database<Record<string, never>>;

export async function count(db: DB, table: string) {
  const [rows] = (await db.execute(sql.raw(`SELECT COUNT(*) AS n FROM \`${table}\``))) as unknown as [{ n: number }[]];
  return Number(rows[0].n);
}

/**
 * Load the demo content. With replace=false only empty tables are filled
 * (fresh install). With replace=true the content tables are emptied first
 * (bookings and users are never touched).
 */
export async function loadDemo(db: DB, replace: boolean) {
  const fill = async (table: string, insert: () => Promise<unknown>) => {
    if (replace) await db.execute(sql.raw(`DELETE FROM \`${table}\``));
    if (replace || (await count(db, table)) === 0) {
      await insert();
      console.log(`✓ ${table}`);
    }
  };

  await fill("packages", () =>
    db.insert(s.packages).values(
      PACKAGES.map((p, i) => ({
        slug: p.slug, imageUrl: p.imageUrl, priceFrom: p.priceFrom, currency: "USD", priceIsExample: false,
        featured: p.featured, tag: p.tag, inclusions: p.inclusions, excluded: p.excluded, itinerary: p.itinerary,
        photos: p.photos, i18n: p.i18n, sort: i + 1, active: true,
      })),
    ),
  );
  await fill("experiences", () =>
    db.insert(s.experiences).values(
      EXPERIENCES.map((e, i) => ({
        slug: e.slug, imageUrl: e.imageUrl, badge: e.badge, priceFrom: e.priceFrom, linkTarget: "#experiences",
        i18n: e.i18n, highlights: e.highlights, photos: e.photos, sort: i + 1, active: true,
      })),
    ),
  );
  await fill("extras", () => db.insert(s.extras).values(EXTRAS.map((x, i) => ({ ...x, sort: i + 1, active: true }))));
  await fill("gallery", () =>
    db.insert(s.gallery).values(GALLERY.map(([imageUrl, size, i18n], i) => ({ imageUrl, size, i18n, sort: i + 1, active: true }))),
  );
  await fill("faqs", () => db.insert(s.faqs).values(FAQS.map((i18n, i) => ({ i18n, sort: i + 1, active: true }))));
  await fill("posts", () =>
    db.insert(s.posts).values(
      POSTS.map((p) => ({ slug: p.slug, coverUrl: p.coverUrl, i18n: p.i18n, status: "published" as const, publishedAt: new Date(Date.now() - p.daysAgo * 86400_000) })),
    ),
  );
  await fill("site_pages", () =>
    db.insert(s.sitePages).values(SITE_PAGES.map((p, i) => ({ slug: p.slug, i18n: p.i18n, inFooter: true, sort: i + 1, active: true }))),
  );

  // Settings: on a fresh install add missing keys; on replace overwrite the demo values.
  for (const [key, value] of Object.entries(SETTINGS)) {
    if (replace) await db.insert(s.settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
    else await db.insert(s.settings).values({ key, value }).onDuplicateKeyUpdate({ set: { key: sql`\`key\`` } });
  }

  // Texts that replace the prototype placeholders.
  for (const [key, byLocale] of Object.entries(CONTENT))
    for (const [locale, value] of Object.entries(byLocale)) {
      if (replace) await db.insert(s.content).values({ key, locale, value }).onDuplicateKeyUpdate({ set: { value } });
      else await db.insert(s.content).values({ key, locale, value }).onDuplicateKeyUpdate({ set: { key: sql`\`key\`` } });
    }
}

/** Contact settings still holding sample/placeholder values get the real ones. Real edits are kept. */
const PLACEHOLDERS = ["", "+20 100 000 0000", "+20 10 0000 0000", "hello@osertours.com", "https://instagram.com/osertours", "https://facebook.com/osertours", "Corniche El Nil, Luxor, Egypt", "Luxor Temple, Luxor, Egypt"];
export async function upgradeContacts(db: DB) {
  for (const key of ["phone", "whatsapp", "email", "instagram", "facebook", "tiktok", "address", "mapQuery"]) {
    const [rows] = (await db.execute(sql`SELECT value FROM settings WHERE \`key\` = ${key}`)) as unknown as [{ value: string | null }[]];
    const current = rows[0]?.value ?? "";
    const value = SETTINGS[key] ?? "";
    if (current !== value && PLACEHOLDERS.includes(current))
      await db.insert(s.settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  }
}
