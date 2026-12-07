import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { Notice } from "@/components/admin/Forms";

export default async function Extras({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.extras).orderBy(asc(s.extras.sort), asc(s.extras.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>Free extras</h1><p className="sub">Items in &ldquo;More of Egypt, at no extra cost&rdquo;.</p></div>
        <Link className="btn" href="/admin/extras/new">+ Add free extra</Link>
      </div>
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead><tr><th>Title</th><th>Badge</th><th>Icon</th><th>Order</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id}>
                <td><b>{pick(x.i18n, "en", "title")}</b><br /><span className="muted">{pick(x.i18n, "en", "description")}</span></td>
                <td>{x.badge}</td><td>{x.icon}</td><td>{x.sort}</td>
                <td><span className={`badge ${x.active ? "b-on" : "b-off"}`}>{x.active ? "Live" : "Hidden"}</span></td>
                <td><Link className="btn ghost sm" href={`/admin/extras/${x.id}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
