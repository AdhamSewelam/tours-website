import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { saveSitePage, deleteSitePage } from "../../actions";
import { LocaleFields, SubmitButton, ConfirmButton, Notice } from "@/components/admin/Forms";

export default async function EditPolicy({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const session = await requireSession();
  const t = await getAdminT();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const [p] = isNew ? [undefined] : await db.select().from(s.sitePages).where(eq(s.sitePages.id, Number(id)));
  if (!isNew && !p) notFound();
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><Link href="/admin/policies" className="muted">{t("← Policies & pages")}</Link><h1>{t(isNew ? "New page" : "Edit page")}</h1></div>
        {p?.active && <a className="btn ghost" href={`/en/policies/${p.slug}`} target="_blank" rel="noopener">{t("View page ↗")}</a>}
      </div>
      <form action={saveSitePage}>
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start", gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }}>
          <div className="card">
            <LocaleFields
              values={p?.i18n ?? {}}
              fields={[
                { name: "title", label: "Title" },
                { name: "body", label: "Text", textarea: true, hint: "Blank line = new paragraph. “## ” = heading, “### ” = small heading, “- ” = bullet." },
                { name: "seoTitle", label: "Google title (SEO)", hint: "Optional. The blue title in Google results, about 50–60 characters. Empty uses the name." },
                { name: "seoDescription", label: "Google description (SEO)", textarea: true, hint: "Optional. The grey text under the title in Google, about 140–155 characters. Empty uses the short description." },
              ]}
            />
          </div>
          <div>
            <div className="card grid">
              <label className="f">{t("URL name")}<small>{t("Leave empty to create it from the English title")}</small><input name="slug" defaultValue={p?.slug ?? ""} /></label>
              <label className="f">{t("Order")}<input type="number" name="sort" defaultValue={p?.sort ?? 0} /></label>
              <label className="check"><input type="checkbox" name="inFooter" defaultChecked={p?.inFooter ?? true} /> {t("Show link in the footer")}</label>
              <label className="check"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> {t("Show on website")}</label>
            </div>
            <SubmitButton>{t("Save page")}</SubmitButton>
          </div>
        </div>
      </form>
      {p && session.role === "admin" && (
        <form action={deleteSitePage} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton>{t("Delete page")}</ConfirmButton>
        </form>
      )}
    </>
  );
}
