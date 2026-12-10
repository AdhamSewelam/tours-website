import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { Notice } from "@/components/admin/Forms";

export default async function Policies({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireSession();
  const t = await getAdminT();
  const sp = await searchParams;
  const rows = await db.select().from(s.sitePages).orderBy(asc(s.sitePages.sort), asc(s.sitePages.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div>
          <h1>{t("Policies & pages")}</h1>
          <p className="sub">{t("Privacy, terms, booking & cancellation… Shown in the website footer.")}</p>
        </div>
        <Link className="btn" href="/admin/policies/new">{t("+ Add page")}</Link>
      </div>
      <div className="notice" style={{ background: "#fff6e5", color: "#7a5410" }}>{t("The starting texts are samples. Have them checked by a lawyer before the website goes live.")}</div>
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead><tr><th>{t("Title")}</th><th>{t("Link")}</th><th>{t("Footer")}</th><th>{t("Status")}</th><th></th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td><b>{pick(p.i18n, "en", "title")}</b><br /><span className="muted">{pick(p.i18n, "ar", "title")}</span></td>
                <td><span className="muted">/policies/{p.slug}</span></td>
                <td>{p.inFooter ? "✓" : "—"}</td>
                <td><span className={`badge ${p.active ? "b-on" : "b-off"}`}>{t(p.active ? "Live" : "Hidden")}</span></td>
                <td className="row-actions">
                  <Link className="btn ghost sm" href={`/admin/policies/${p.id}`}>{t("Edit")}</Link>
                  {p.active && <a className="btn ghost sm" href={`/en/policies/${p.slug}`} target="_blank" rel="noopener">{t("View ↗")}</a>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
