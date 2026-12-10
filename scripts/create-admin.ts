/**
 * Create (or reset the password of) an admin account.
 * Usage: npm run admin:create -- email@example.com "new password" ["Full Name"]
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { users } from "../src/db/schema";
import { getDatabaseUrl } from "../src/db/url";

async function main() {
  const [email, password, name = "Admin"] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Usage: npm run admin:create -- email@example.com "password" ["Name"]');
    process.exit(1);
  }
  if (password.length < 8) throw new Error("Password must be at least 8 characters");
  const conn = await mysql.createConnection({ uri: getDatabaseUrl()! });
  const db = drizzle(conn);
  const hash = await bcrypt.hash(password, 10);
  const e = email.toLowerCase();
  const [existing] = await db.select().from(users).where(eq(users.email, e));
  if (existing) {
    await db.update(users).set({ passwordHash: hash, role: "admin", active: true }).where(eq(users.id, existing.id));
    console.log(`✓ Password reset for ${e} (role: admin)`);
  } else {
    await db.insert(users).values({ name, email: e, passwordHash: hash, role: "admin" });
    console.log(`✓ Admin created: ${e}`);
  }
  await conn.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
