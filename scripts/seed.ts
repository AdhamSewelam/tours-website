/**
 * Fills an empty database with the Oser Tours demo content and all site texts
 * (6 languages), and creates the first admin account from ADMIN_EMAIL / ADMIN_PASSWORD.
 * Safe to run again: it only fills empty tables and adds missing texts.
 * To REPLACE existing content with the demo content, use `npm run db:demo -- --yes`.
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import * as s from "../src/db/schema";
import T from "./seed-data/translations.json";
import { loadDemo, count, upgradeContacts } from "./demo-load";

type Dict = Record<string, string>;
const tr = T as Record<string, Dict>;
const LOCALES = Object.keys(tr);

// Keys that now live on their own records (packages, experiences, …) instead of the texts table.
const ENTITY_KEY = /^(pk\.(basic|p2|p3)\.|pk\.inc|exp\.[fcbk]\.|comp\.[fd]\.[td]|gal\.\d|opt\.(basic|p2|p3|balloon))/;


async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const conn = await mysql.createConnection({ uri: url, charset: "utf8mb4" });
  const db = drizzle(conn);

  // Demo packages, experiences, extras, gallery, FAQ, guides, policies, settings
  // and demo texts (only into empty tables / missing keys).
  await loadDemo(db, false);
  await upgradeContacts(db);

  // Texts: add any missing key/language (never overwrites edits made in the dashboard).
  {
    const rows = [];
    for (const l of LOCALES)
      for (const [key, value] of Object.entries(tr[l]))
        if (!ENTITY_KEY.test(key)) rows.push({ key, locale: l, value });
    const before = await count(db, "content");
    for (let i = 0; i < rows.length; i += 200)
      await db.insert(s.content).values(rows.slice(i, i + 200)).onDuplicateKeyUpdate({ set: { key: sql`\`key\`` } });
    const added = (await count(db, "content")) - before;
    console.log(`✓ content: ${added} new texts (${rows.length} total)`);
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
