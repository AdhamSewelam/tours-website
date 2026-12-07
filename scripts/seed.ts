/**
 * Fills an empty database with the prototype content (all 6 languages)
 * and creates the first admin account from ADMIN_EMAIL / ADMIN_PASSWORD.
 * Safe to run twice: it skips tables that already have rows.
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import * as s from "../src/db/schema";
import T from "./seed-data/translations.json";

type Dict = Record<string, string>;
const tr = T as Record<string, Dict>;
const LOCALES = Object.keys(tr);

/** Build { en: { field: tr.en[key] }, ar: {...} } from a field→key map. */
function i18n(map: Record<string, string>, clean = (v: string) => v) {
  const out: Record<string, Record<string, string>> = {};
  for (const l of LOCALES) {
    out[l] = {};
    for (const [field, key] of Object.entries(map)) {
      const v = tr[l]?.[key];
      if (v) out[l][field] = clean(v);
    }
  }
  return out;
}
const stripPh = (v: string) => v.replace(/\s*<span class="ph">.*?<\/span>/, "").trim();
const phText = (key: string) => {
  const o: Record<string, Record<string, string>> = {};
  for (const l of LOCALES) {
    const m = tr[l]?.[key]?.match(/<span class="ph">(.*?)<\/span>/);
    if (m) o[l] = { note: m[1] };
  }
  return o;
};
const merge = (a: Record<string, Record<string, string>>, b: Record<string, Record<string, string>>) => {
  for (const l of Object.keys(b)) a[l] = { ...(a[l] || {}), ...b[l] };
  return a;
};
const list = (...keys: string[]) => {
  const o: Record<string, string[]> = {};
  for (const l of LOCALES) o[l] = keys.map((k) => tr[l]?.[k]).filter(Boolean) as string[];
  return o;
};
const img = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

// Keys that now live on their own records (packages, experiences, …) instead of the texts table.
const ENTITY_KEY = /^(pk\.(basic|p2|p3)\.|pk\.inc|exp\.[fcbk]\.|comp\.[fd]\.[td]|gal\.\d|opt\.(basic|p2|p3|balloon))/;

async function count(db: { execute: (q: ReturnType<typeof sql.raw>) => Promise<unknown> }, table: string) {
  const [rows] = (await db.execute(sql.raw(`SELECT COUNT(*) AS n FROM \`${table}\``))) as unknown as [
    { n: number }[],
  ];
  return Number(rows[0].n);
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const conn = await mysql.createConnection({ uri: url, charset: "utf8mb4" });
  const db = drizzle(conn);

  if ((await count(db, "content")) === 0) {
    const rows = [];
    for (const l of LOCALES)
      for (const [key, value] of Object.entries(tr[l]))
        if (!ENTITY_KEY.test(key)) rows.push({ key, locale: l, value });
    await db.insert(s.content).values(rows);
    console.log(`✓ content: ${rows.length} texts`);
  }

  if ((await count(db, "settings")) === 0) {
    await db.insert(s.settings).values([
      { key: "brandName", value: "Your Logo" },
      { key: "showPrototypeBanner", value: "1" },
      { key: "heroImage", value: img("1539768942893-daf53e448371", 2000) },
      { key: "complimentaryImage", value: img("1684100096410-fd39cdff91a3", 1000) },
      { key: "balloonImage", value: img("1777672351237-48a2a105c150", 2000) },
      { key: "balloonPrice", value: "" },
      { key: "currency", value: "USD" },
      { key: "phone", value: "" },
      { key: "whatsapp", value: "" },
      { key: "email", value: "" },
      { key: "address", value: "" },
      { key: "instagram", value: "" },
      { key: "facebook", value: "" },
      { key: "tiktok", value: "" },
      { key: "footerCredit", value: "Design by SEWELAMX" },
    ]);
    console.log("✓ settings");
  }

  if ((await count(db, "packages")) === 0) {
    await db.insert(s.packages).values([
      {
        slug: "basic",
        imageUrl: img("1553913861-c0fddf2619ee", 1000),
        featured: true,
        tag: "new",
        inclusions: list("pk.inc1", "pk.inc2"),
        i18n: i18n({ name: "pk.basic.name", description: "pk.basic.desc", freeLine: "pk.basic.free" }),
        sort: 1,
      },
      {
        slug: "package-2",
        imageUrl: img("1629468855534-450d7c4c5f72", 1000),
        tag: "placeholder",
        inclusions: list("pk.inc1", "pk.inc2", "pk.inc3"),
        i18n: i18n({ name: "pk.p2.name", description: "pk.p2.desc" }),
        sort: 2,
      },
      {
        slug: "package-3",
        imageUrl: img("1541769740-098e80269166", 1000),
        tag: "placeholder",
        inclusions: list("pk.inc1", "pk.inc2", "pk.inc3"),
        i18n: i18n({ name: "pk.p3.name", description: "pk.p3.desc" }),
        sort: 3,
      },
    ]);
    console.log("✓ packages");
  }

  if ((await count(db, "experiences")) === 0) {
    await db.insert(s.experiences).values([
      { slug: "felucca", imageUrl: img("1702909171874-f003a93bc66c", 1000), badge: "complimentary", linkTarget: "#complimentary", i18n: i18n({ title: "exp.f.t", description: "exp.f.d" }), sort: 1 },
      { slug: "nile-cruise", imageUrl: img("1778402153163-fc9a5fd0131a", 1000), badge: "none", linkTarget: "#complimentary", i18n: i18n({ title: "exp.c.t", description: "exp.c.d" }), sort: 2 },
      { slug: "hot-air-balloon", imageUrl: img("1648139210607-7b30b1034830", 1000), badge: "optional", linkTarget: "#balloon", i18n: i18n({ title: "exp.b.t", description: "exp.b.d" }), sort: 3 },
      { slug: "culture", imageUrl: img("1762858279425-ed77c08d7a1c", 1000), badge: "tbc", linkTarget: "#gallery", i18n: i18n({ title: "exp.k.t", description: "exp.k.d" }), sort: 4 },
    ]);
    console.log("✓ experiences");
  }

  if ((await count(db, "extras")) === 0) {
    await db.insert(s.extras).values([
      { icon: "sail", badge: "complimentary", i18n: i18n({ title: "comp.f.t", description: "comp.f.d" }), sort: 1 },
      {
        icon: "water",
        badge: "free",
        i18n: merge(i18n({ title: "comp.d.t", description: "comp.d.d" }, stripPh), phText("comp.d.d")),
        sort: 2,
      },
    ]);
    console.log("✓ extras");
  }

  if ((await count(db, "gallery")) === 0) {
    const g: [string, "normal" | "large" | "tall" | "wide", string, number][] = [
      ["1568322445389-f64ac2515020", "large", "gal.1", 1200],
      ["1761351108766-8ddf19b835ac", "normal", "gal.2", 800],
      ["1761560673311-609d646f18a3", "tall", "gal.3", 800],
      ["1662567819563-0a5bf182f3a8", "normal", "gal.4", 800],
      ["1559738933-d69ac3ff674b", "normal", "gal.5", 800],
      ["1648139210540-7413f5a6523f", "normal", "gal.6", 800],
      ["1778402153163-fc9a5fd0131a", "wide", "gal.7", 1400],
    ];
    await db.insert(s.gallery).values(
      g.map(([id, size, key, w], i) => ({ imageUrl: img(id, w), size, i18n: i18n({ caption: key }), sort: i + 1 })),
    );
    console.log("✓ gallery");
  }

  if ((await count(db, "users")) === 0) {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
      console.warn("! ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin user created (run `npm run admin:create` later)");
    } else {
      await db.insert(s.users).values({
        name: "Admin",
        email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(password, 10),
        role: "admin",
      });
      console.log(`✓ admin user: ${email}`);
    }
  }

  await conn.end();
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
