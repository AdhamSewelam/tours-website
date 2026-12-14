import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { saveExperience, deleteExperience } from "../../actions";
import { LocaleFields, ImageField, PhotosField, SubmitButton, ConfirmButton } from "@/components/admin/Forms";

export default async function EditExperience({ params }: { params: Promise<{ id: string }> }) {
  const t = await getAdminT();
  await requireSession();
  const { id } = await params;
  const isNew = id === "new";
  const [e] = isNew ? [undefined] : await db.select().from(s.experiences).where(eq(s.experiences.id, Number(id)));
  if (!isNew && !e) notFound();
  return (
    <>
      <div className="top"><div><Link href="/admin/experiences" className="muted">{t("← Experiences")}</Link><h1>{isNew ? t("New experience") : `${t("Edit:")} ${e?.i18n?.en?.title ?? e?.slug}`}</h1></div>{e && <a className="btn ghost" href={`/en/experiences/${e.slug}`} target="_blank" rel="noopener">{t("View page ↗")}</a>}</div>
      <form action={saveExperience}>
        <input type="hidden" name="id" value={e?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="card">
            <h2>{t("Texts")}</h2>
            <LocaleFields
              values={e?.i18n ?? {}}
              fields={[
                { name: "title", label: "Title" },
                { name: "description", label: "Short description", textarea: true, hint: "Shown on cards and at the top of the page." },
                { name: "body", label: "Full description (experience page)", textarea: true, hint: "Blank line = new paragraph. “## ” = heading, “- ” = bullet." },
                { name: "duration", label: "Duration", hint: "e.g. 1 hour, half day" },
                { name: "location", label: "Location", hint: "e.g. Luxor, Aswan" },
                { name: "seoTitle", label: "Google title (SEO)", hint: "Optional. The blue title in Google results, about 50–60 characters. Empty uses the name." },
                { name: "seoDescription", label: "Google description (SEO)", textarea: true, hint: "Optional. The grey text under the title in Google, about 140–155 characters. Empty uses the short description." },
              ]}
              lists={[{ name: "hl", label: "Highlights", hint: "One per line.", values: e?.highlights ?? {} }]}
            />
          </div>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Display")}</h2>
              <label className="f">{t("Badge")}
                <select name="badge" defaultValue={e?.badge ?? "none"}>
                  <option value="none">{t("None")}</option>
                  <option value="complimentary">{t("Complimentary")}</option>
                  <option value="free">{t("Free")}</option>
                  <option value="optional">{t("Optional experience")}</option>
                  <option value="tbc">{t("Details TBC")}</option>
                </select>
              </label>
              <div className="grid g2">
                <input type="hidden" name="linkTarget" value={e?.linkTarget ?? "#experiences"} />
                <label className="f">{t("Order")}<input type="number" name="sort" defaultValue={e?.sort ?? 0} /></label>
              </div>
              <label className="f">{t("Price from")}<small>{t("Per person. Leave empty for “Price on request” (balloon uses the price in Settings if empty).")}</small><input type="number" step="0.01" min="0" name="priceFrom" defaultValue={e?.priceFrom ?? ""} /></label>
              <label className="f">{t("URL name (slug)")}<input name="slug" defaultValue={e?.slug ?? ""} required pattern="[a-z0-9-]+" /></label>
              <label className="check"><input type="checkbox" name="active" defaultChecked={e?.active ?? true} /> {t("Show on website")}</label>
            </div>
            <div className="card grid"><ImageField name="imageUrl" label="Main photo" value={e?.imageUrl} /><PhotosField name="photos" label="More photos" value={e?.photos} /></div>
            <SubmitButton>{t("Save experience")}</SubmitButton>
          </div>
        </div>
      </form>
      {e && (
        <form action={deleteExperience} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={e.id} />
          <ConfirmButton>{t("Delete experience")}</ConfirmButton>
        </form>
      )}
    </>
  );
}
