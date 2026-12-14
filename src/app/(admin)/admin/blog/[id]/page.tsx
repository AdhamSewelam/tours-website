import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { savePost, deletePost } from "../../actions";
import { LocaleFields, ImageField, SubmitButton, ConfirmButton, Notice } from "@/components/admin/Forms";

export default async function EditPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const [p] = isNew ? [undefined] : await db.select().from(s.posts).where(eq(s.posts.id, Number(id)));
  if (!isNew && !p) notFound();
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div><Link href="/admin/blog" className="muted">{t("← Travel guides")}</Link><h1>{t(isNew ? "New guide" : "Edit guide")}</h1></div>
        {p?.status === "published" && <a className="btn ghost" href={`/en/blog/${p.slug}`} target="_blank" rel="noopener">{t("View page ↗")}</a>}
      </div>
      <form action={savePost}>
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start", gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }}>
          <div className="card">
            <LocaleFields
              values={p?.i18n ?? {}}
              fields={[
                { name: "title", label: "Title" },
                { name: "excerpt", label: "Short summary", textarea: true, hint: "Shown on the guides list and in Google results." },
                { name: "body", label: "Article", textarea: true, hint: "Blank line = new paragraph. “## ” = heading, “### ” = small heading, “- ” = bullet." },
                { name: "seoTitle", label: "Google title (SEO)", hint: "Optional. The blue title in Google results, about 50–60 characters. Empty uses the name." },
                { name: "seoDescription", label: "Google description (SEO)", textarea: true, hint: "Optional. The grey text under the title in Google, about 140–155 characters. Empty uses the short description." },
              ]}
            />
          </div>
          <div>
            <div className="card grid">
              <label className="f">{t("Status")}
                <select name="status" defaultValue={p?.status ?? "draft"}><option value="draft">{t("Draft (hidden)")}</option><option value="published">{t("Published")}</option></select>
              </label>
              <label className="f">{t("URL name")}<small>{t("Leave empty to create it from the English title")}</small><input name="slug" defaultValue={p?.slug ?? ""} /></label>
            </div>
            <div className="card"><ImageField name="coverUrl" label="Cover photo" value={p?.coverUrl} /></div>
            <SubmitButton>{t("Save guide")}</SubmitButton>
          </div>
        </div>
      </form>
      {p && (
        <form action={deletePost} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton>{t("Delete guide")}</ConfirmButton>
        </form>
      )}
    </>
  );
}
