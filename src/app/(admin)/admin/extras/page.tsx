import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { Notice } from "@/components/admin/Forms";

export default async function Extras({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.extras).orderBy(asc(s.extras.sort), asc(s.extras.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>{t("Free extras")}</h1><p className="sub">{t("Items in “More of Egypt, at no extra cost”.")}</p></div>
        <Link className="btn" href="/admin/extras/new">{t("+ Add free extra")}</Link>
      </div>
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead><tr><th>{t("Title")}</th><th>{t("Badge")}</th><th>{t("Icon")}</th><th>{t("Order")}</th><th>{t("Status")}</th><th></th></tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id}>
                <td><b>{pick(x.i18n, "en", "title")}</b><br /><span className="muted">{pick(x.i18n, "en", "description")}</span></td>
                <td>{x.badge}</td><td>{x.icon}</td><td>{x.sort}</td>
                <td><span className={`badge ${x.active ? "b-on" : "b-off"}`}>{t(x.active ? "Live" : "Hidden")}</span></td>
                <td><Link className="btn ghost sm" href={`/admin/extras/${x.id}`}>{t("Edit")}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
