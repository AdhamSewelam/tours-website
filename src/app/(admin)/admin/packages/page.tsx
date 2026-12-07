import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { formatPrice } from "@/lib/data";
import { Notice } from "@/components/admin/Forms";

export default async function Packages({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.packages).orderBy(asc(s.packages.sort), asc(s.packages.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>Packages</h1><p className="sub">Shown in the &ldquo;Travel Packages&rdquo; section, in this order.</p></div>
        <Link className="btn" href="/admin/packages/new">+ Add package</Link>
      </div>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead><tr><th></th><th>Name</th><th>Price from</th><th>Label</th><th>Order</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>{p.imageUrl ? <img className="thumb" src={p.imageUrl} alt="" /> : <span className="thumb" />}</td>
                <td><b>{pick(p.i18n, "en", "name") || p.slug}</b>{p.featured && <> <span className="badge b-new">Highlighted</span></>}<br /><span className="muted">{p.slug}</span></td>
                <td>{formatPrice(p.priceFrom, p.currency) ?? <span className="muted">Not set</span>}{p.priceIsExample && <><br /><span className="badge">example</span></>}</td>
                <td>{p.tag === "none" ? "—" : p.tag}</td>
                <td>{p.sort}</td>
                <td><span className={`badge ${p.active ? "b-on" : "b-off"}`}>{p.active ? "Live" : "Hidden"}</span></td>
                <td><Link className="btn ghost sm" href={`/admin/packages/${p.id}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
