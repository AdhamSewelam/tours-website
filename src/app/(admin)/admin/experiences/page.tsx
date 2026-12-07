import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { Notice } from "@/components/admin/Forms";

export default async function Experiences({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.experiences).orderBy(asc(s.experiences.sort), asc(s.experiences.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>{t("Experiences")}</h1><p className="sub">{t("Cards in “Experiences to remember”: felucca, Nile cruise, balloon…")}</p></div>
        <Link className="btn" href="/admin/experiences/new">{t("+ Add experience")}</Link>
      </div>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead><tr><th></th><th>{t("Title")}</th><th>{t("Badge")}</th><th>{t("Order")}</th><th>{t("Status")}</th><th></th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td>{e.imageUrl ? <img className="thumb" src={e.imageUrl} alt="" /> : <span className="thumb" />}</td>
                <td><b>{pick(e.i18n, "en", "title")}</b><br /><span className="muted">{e.slug}</span></td>
                <td>{e.badge === "none" ? "—" : e.badge}</td>
                <td>{e.sort}</td>
                <td><span className={`badge ${e.active ? "b-on" : "b-off"}`}>{t(e.active ? "Live" : "Hidden")}</span></td>
                <td><Link className="btn ghost sm" href={`/admin/experiences/${e.id}`}>{t("Edit")}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">{t("Tip: experiences with the “Optional” badge also appear in the booking form list. The balloon section uses the experience with URL name")} <code>{t("hot-air-balloon")}</code>.</p>
    </>
  );
}
