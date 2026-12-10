/**
 * Database setup shared by `npm run db:setup` and the website itself.
 * On a new host (e.g. Hostinger) the site runs this on its first request:
 * creates/updates the tables, fills the starting content and texts, applies
 * content upgrades and creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD.
 * Everything is safe to run again and never overwrites edits made in the dashboard.
 */
import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import * as s from "../db/schema";
import T from "../../scripts/seed-data/translations.json";
import { loadDemo, count } from "../../scripts/demo-load";
import { runUpgrades } from "./site-upgrades";
import { getDatabaseUrl } from "../db/url";

type Dict = Record<string, string>;
const tr = T as Record<string, Dict>;

// Keys that live on their own records (packages, experiences, …) instead of the texts table.
const ENTITY_KEY = /^(pk\.(basic|p2|p3)\.|pk\.inc|exp\.[fcbk]\.|comp\.[fd]\.[td]|gal\.\d|opt\.(basic|p2|p3|balloon))/;

export async function setupDatabase(log: (m: string) => void = () => {}) {
  const url = getDatabaseUrl();
  if (!url) throw new Error("Database is not configured: set DATABASE_URL (or DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)");
  const conn = await mysql.createConnection({ uri: url, multipleStatements: true, charset: "utf8mb4" });
  try {
    const db = drizzle(conn);

    // 1. Tables
    const folder = path.join(process.cwd(), "drizzle");
    if (!fs.existsSync(folder)) throw new Error(`Migrations folder not found: ${folder}`);
    await migrate(db, { migrationsFolder: folder });
    log("✓ Database tables are up to date");

    // 2. Starting content (only into empty tables) + upgrades for older databases
    await loadDemo(db, false);
    await runUpgrades(db);

    // 3. Texts: add any missing key/language
    const rows = [];
    for (const l of Object.keys(tr))
      for (const [key, value] of Object.entries(tr[l])) if (!ENTITY_KEY.test(key)) rows.push({ key, locale: l, value });
    const before = await count(db, "content");
    for (let i = 0; i < rows.length; i += 200)
      await db.insert(s.content).values(rows.slice(i, i + 200)).onDuplicateKeyUpdate({ set: { key: sql`\`key\`` } });
    log(`✓ content: ${(await count(db, "content")) - before} new texts (${rows.length} total)`);

    // 4. First admin
    if ((await count(db, "users")) === 0) {
      const email = process.env.ADMIN_EMAIL;
      const password = process.env.ADMIN_PASSWORD;
      if (!email || !password) log("! ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin user created");
      else {
        await db.insert(s.users).values({ name: "Admin", email: email.toLowerCase(), passwordHash: await bcrypt.hash(password, 10), role: "admin" });
        log(`✓ admin user: ${email}`);
      }
    }
  } finally {
    await conn.end();
  }
}

let ready: Promise<void> | null = null;
/** Runs setupDatabase once per server start. */
export function ensureDatabase() {
  ready ??= setupDatabase((m) => console.log("[setup]", m)).catch((e) => {
    console.error("[setup] Database setup failed:", e);
    ready = null; // try again on the next request
  });
  return ready;
}
