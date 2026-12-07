import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __toursPool: mysql.Pool | undefined;
}

function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return mysql.createPool({
    uri: url,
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
