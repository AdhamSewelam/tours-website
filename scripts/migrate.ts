import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import mysql from "mysql2/promise";
import { getDatabaseUrl } from "../src/db/url";

async function main() {
  const url = getDatabaseUrl();
  if (!url) throw new Error("DATABASE_URL is not set (copy .env.example to .env)");
  const conn = await mysql.createConnection({ uri: url, multipleStatements: true });
  await migrate(drizzle(conn), { migrationsFolder: "./drizzle" });
  console.log("✓ Database tables are up to date");
  await conn.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
