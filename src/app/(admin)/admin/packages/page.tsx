import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { formatPrice } from "@/lib/data";
import { Notice } from "@/components/admin/Forms";

export default async function Packages({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.packages).orderBy(asc(s.packages.sort), asc(s.packages.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>{t("Packages")}</h1><p className="sub">{t("Shown in the “Travel Packages” section, in this order.")}</p></div>
        <Link className="btn" href="/admin/packages/new">{t("+ Add package")}</Link>
      </div>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead><tr><th></th><th>{t("Name")}</th><th>{t("Price from")}</th><th>{t("Label")}</th><th>{t("Order")}</th><th>{t("Status")}</th><th></th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>{p.imageUrl ? <img className="thumb" src={p.imageUrl} alt="" /> : <span className="thumb" />}</td>
                <td><b>{pick(p.i18n, "en", "name") || p.slug}</b>{p.featured && <> <span className="badge b-new">{t("Highlighted")}</span></>}<br /><span className="muted">{p.slug}</span></td>
                <td>{formatPrice(p.priceFrom, p.currency) ?? <span className="muted">{t("Not set")}</span>}{p.priceIsExample && <><br /><span className="badge">{t("example")}</span></>}</td>
                <td>{p.tag === "none" ? "—" : p.tag}</td>
                <td>{p.sort}</td>
                <td><span className={`badge ${p.active ? "b-on" : "b-off"}`}>{t(p.active ? "Live" : "Hidden")}</span></td>
                <td><Link className="btn ghost sm" href={`/admin/packages/${p.id}`}>{t("Edit")}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
