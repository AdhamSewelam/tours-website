import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { Notice } from "@/components/admin/Forms";

export default async function Faqs({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.faqs).orderBy(asc(s.faqs.sort), asc(s.faqs.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>{t("FAQ")}</h1><p className="sub">{t("Questions on the FAQ page, in this order.")}</p></div>
        <div className="row-actions"><a className="btn ghost" href="/en/faq" target="_blank" rel="noopener">{t("View page ↗")}</a><Link className="btn" href="/admin/faq/new">{t("+ Add question")}</Link></div>
      </div>
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead><tr><th>{t("Question")}</th><th>{t("Order")}</th><th>{t("Status")}</th><th></th></tr></thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id}>
                <td><b>{pick(f.i18n, "en", "question")}</b><br /><span className="muted">{pick(f.i18n, "en", "answer").slice(0, 120)}</span></td>
                <td>{f.sort}</td>
                <td><span className={`badge ${f.active ? "b-on" : "b-off"}`}>{t(f.active ? "Live" : "Hidden")}</span></td>
                <td><Link className="btn ghost sm" href={`/admin/faq/${f.id}`}>{t("Edit")}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
