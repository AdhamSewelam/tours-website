import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { pick } from "@/lib/i18n";
import { Notice } from "@/components/admin/Forms";

export default async function Gallery({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const sp = await searchParams;
  const rows = await db.select().from(s.gallery).orderBy(asc(s.gallery.sort), asc(s.gallery.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><h1>{t("Gallery")}</h1><p className="sub">{t("Photos in “A glimpse of what awaits”.")}</p></div>
        <Link className="btn" href="/admin/gallery/new">{t("+ Add photo")}</Link>
      </div>
      <div className="grid g4">
        {rows.map((g) => (
          <Link key={g.id} href={`/admin/gallery/${g.id}`} className="card" style={{ textDecoration: "none", padding: ".6rem" }}>
            <img src={g.imageUrl} alt="" className="preview" style={{ height: 120 }} />
            <div style={{ marginTop: ".4rem", display: "flex", justifyContent: "space-between", gap: ".4rem" }}>
              <span>{pick(g.i18n, "en", "caption") || "—"}</span>
              <span className={`badge ${g.active ? "b-on" : "b-off"}`}>{g.size}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
