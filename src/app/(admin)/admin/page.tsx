import Link from "next/link";
import { count, desc, eq, gte } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession } from "@/lib/admin";
import { Notice } from "@/components/admin/Forms";

export default async function Overview({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const session = await requireSession();
  const sp = await searchParams;
  const weekAgo = new Date(Date.now() - 7 * 86400_000);
  const [[newB], [weekB], [allB], [pk], [ex], latest] = await Promise.all([
    db.select({ n: count() }).from(s.bookings).where(eq(s.bookings.status, "new")),
    db.select({ n: count() }).from(s.bookings).where(gte(s.bookings.createdAt, weekAgo)),
    db.select({ n: count() }).from(s.bookings),
    db.select({ n: count() }).from(s.packages).where(eq(s.packages.active, true)),
    db.select({ n: count() }).from(s.experiences).where(eq(s.experiences.active, true)),
    db.select().from(s.bookings).orderBy(desc(s.bookings.createdAt)).limit(6),
  ]);

  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div>
          <h1>Welcome, {session.name}</h1>
          <p className="sub">Here&apos;s what&apos;s happening on the website.</p>
        </div>
        <Link className="btn ghost" href="/en" target="_blank">View website ↗</Link>
      </div>
      <div className="grid g4" style={{ marginBottom: "1rem" }}>
        <div className="stat"><b>{newB.n}</b><span>New bookings</span></div>
        <div className="stat"><b>{weekB.n}</b><span>Bookings this week</span></div>
        <div className="stat"><b>{allB.n}</b><span>All bookings</span></div>
        <div className="stat"><b>{pk.n} / {ex.n}</b><span>Packages / experiences live</span></div>
      </div>
      <div className="card">
        <div className="top" style={{ marginBottom: ".4rem" }}>
          <h2 style={{ margin: 0 }}>Latest bookings</h2>
          <Link href="/admin/bookings" className="btn ghost sm">See all</Link>
        </div>
        {latest.length === 0 ? (
          <p className="muted">No bookings yet. They appear here when visitors send the booking form.</p>
        ) : (
          <table>
            <thead><tr><th>Date</th><th>Name</th><th>For</th><th>Contact</th><th>Status</th></tr></thead>
            <tbody>
              {latest.map((b) => (
                <tr key={b.id}>
                  <td>{b.createdAt.toLocaleDateString("en-GB")}</td>
                  <td>{b.name}</td>
                  <td>{b.item}</td>
                  <td>{b.contact}</td>
                  <td><span className={`badge b-${b.status}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="grid g3">
        <Link className="card" href="/admin/packages" style={{ textDecoration: "none" }}><h2>Packages →</h2><p className="muted">Prices, inclusions and photos for each package.</p></Link>
        <Link className="card" href="/admin/content" style={{ textDecoration: "none" }}><h2>Site texts →</h2><p className="muted">Every heading and sentence, in all 6 languages.</p></Link>
        <Link className="card" href="/admin/extras" style={{ textDecoration: "none" }}><h2>Free extras →</h2><p className="muted">What guests get for free (felucca, water…).</p></Link>
      </div>
    </>
  );
}
