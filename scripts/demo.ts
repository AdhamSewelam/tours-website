/**
 * Replace the website content with the Oser Tours demo content
 * (packages, prices, experiences, free extras, gallery, FAQ, guides,
 * policies, settings). Bookings and dashboard users are NOT touched.
 *
 *   npm run db:demo
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { loadDemo } from "./demo-load";
import { getDatabaseUrl } from "../src/db/url";

async function main() {
  const url = getDatabaseUrl();
  if (!url) throw new Error("DATABASE_URL is not set");
  if (!process.argv.includes("--yes")) {
    console.log("This replaces packages, experiences, extras, gallery, FAQ, guides, policies and settings with demo content.");
    console.log("Bookings and users are kept. Run again with:  npm run db:demo -- --yes");
    return;
  }
  const conn = await mysql.createConnection({ uri: url, charset: "utf8mb4" });
  await loadDemo(drizzle(conn), true);
  await conn.end();
  console.log("Done. Demo content loaded.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
