import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { Notice } from "@/components/admin/Forms";

export default async function Guides({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.posts).orderBy(desc(s.posts.updatedAt));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>Travel guides</h1><p className="sub">Articles on the Travel guides page. Good for Google: write about places, seasons and tips.</p></div>
        <Link className="btn" href="/admin/blog/new">+ Write a guide</Link>
      </div>
      <div className="card" style={{ padding: 0 }}>
        {rows.length === 0 ? (
          <p className="muted" style={{ padding: "1.2rem" }}>No guides yet.</p>
        ) : (
          <table>
            <thead><tr><th></th><th>Title</th><th>Status</th><th>Published</th><th></th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.coverUrl ? <img className="thumb" src={p.coverUrl} alt="" /> : <span className="thumb" />}</td>
                  <td><b>{pick(p.i18n, "en", "title")}</b><br /><span className="muted">/blog/{p.slug}</span></td>
                  <td><span className={`badge ${p.status === "published" ? "b-on" : "b-off"}`}>{p.status}</span></td>
                  <td>{p.publishedAt ? new Date(p.publishedAt).toLocaleDateString("en-GB") : "—"}</td>
                  <td className="row-actions">
                    <Link className="btn ghost sm" href={`/admin/blog/${p.id}`}>Edit</Link>
                    {p.status === "published" && <a className="btn ghost sm" href={`/en/blog/${p.slug}`} target="_blank" rel="noopener">View ↗</a>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
