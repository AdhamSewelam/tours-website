import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";
import { getDatabaseUrl } from "./url";

declare global {
  // eslint-disable-next-line no-var
  var __toursPool: mysql.Pool | undefined;
}

function createPool() {
  const url = getDatabaseUrl();
  // No database settings (e.g. during the build): create the pool anyway so importing
  // never fails; it only connects when a page actually queries the database.
  if (!url && process.env.NEXT_PHASE !== "phase-production-build")
    console.error("Database is not configured: set DATABASE_URL (or DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)");
  return mysql.createPool({
    uri: url ?? "mysql://not-configured@127.0.0.1:1/not_configured",
    connectionLimit: 5,
    waitForConnections: true,
    // Hostinger shared MySQL drops idle connections; keep them alive.
    enableKeepAlive: true,
    charset: "utf8mb4",
    timezone: "Z",
  });
}

// Reuse one pool across hot reloads and serverless invocations.
const pool = globalThis.__toursPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalThis.__toursPool = pool;

export const db = drizzle(pool, { schema, mode: "default" });
export { schema };
