/**
 * The MySQL connection address. Uses DATABASE_URL, or builds it from separate
 * variables (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME … or MYSQL_* / DATABASE_*),
 * which is what Hostinger adds when you connect a database to the app.
 * "localhost" is changed to 127.0.0.1 (Node.js on Hostinger needs it).
 */
export function getDatabaseUrl(): string | undefined {
  const env = process.env;
  const pick = (...keys: string[]) => keys.map((k) => env[k]).find((v) => v && v.trim())?.trim();

  let url = pick("DATABASE_URL", "MYSQL_URL", "DB_URL");
  if (!url) {
    const host = pick("DB_HOST", "MYSQL_HOST", "DATABASE_HOST", "MYSQLHOST");
    const user = pick("DB_USER", "DB_USERNAME", "MYSQL_USER", "MYSQL_USERNAME", "DATABASE_USER", "DATABASE_USERNAME", "MYSQLUSER");
    const name = pick("DB_NAME", "DB_DATABASE", "MYSQL_DATABASE", "MYSQL_DB", "DATABASE_NAME", "MYSQLDATABASE");
    const password = pick("DB_PASSWORD", "DB_PASS", "MYSQL_PASSWORD", "DATABASE_PASSWORD", "MYSQLPASSWORD") ?? "";
    const port = pick("DB_PORT", "MYSQL_PORT", "DATABASE_PORT", "MYSQLPORT") ?? "3306";
    if (!host || !user || !name) return undefined;
    url = `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(name)}`;
  }
  return url.replace(/@localhost(?=[:/])/, "@127.0.0.1");
}
