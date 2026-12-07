import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { getSession } from "@/lib/admin";
import { logout } from "./actions";
import { SideNav } from "@/components/admin/SideNav";
import "./admin.css";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) {
    return (
      <html lang="en">
        <body>{children}</body>
      </html>
    );
  }

  const [{ n: newBookings }] = await db.select({ n: count() }).from(s.bookings).where(eq(s.bookings.status, "new"));
  const [{ value: brand } = { value: "Tours" }] = await db
    .select({ value: s.settings.value })
    .from(s.settings)
    .where(eq(s.settings.key, "brandName"));

  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside className="side">
            <div className="brand">
              {brand}
              <small>Dashboard</small>
            </div>
            <SideNav isAdmin={session.role === "admin"} newBookings={Number(newBookings)} />
            <div className="foot">
              <a href="/en" target="_blank" rel="noopener">View website ↗</a>
              <span>
                {session.name} · {session.role}
              </span>
              <form action={logout}>
                <button type="submit">Log out</button>
              </form>
            </div>
          </aside>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
