import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, itineraryToLists, getAdminT } from "@/lib/admin";
import { savePackage, deletePackage } from "../../actions";
import { LocaleFields, ImageField, PhotosField, SubmitButton, ConfirmButton } from "@/components/admin/Forms";

export default async function EditPackage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getAdminT();
  await requireSession();
  const { id } = await params;
  const isNew = id === "new";
  const [p] = isNew ? [undefined] : await db.select().from(s.packages).where(eq(s.packages.id, Number(id)));
  if (!isNew && !p) notFound();

  return (
    <>
      <div className="top">
        <div><Link href="/admin/packages" className="muted">{t("← Packages")}</Link><h1>{isNew ? t("New package") : `${t("Edit:")} ${p?.i18n?.en?.name ?? p?.slug}`}</h1></div>
        {p && <a className="btn ghost" href={`/en/packages/${p.slug}`} target="_blank" rel="noopener">{t("View page ↗")}</a>}
      </div>
      <form action={savePackage}>
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="card">
            <h2>{t("Texts")}</h2>
            <LocaleFields
              values={p?.i18n ?? {}}
              fields={[
                { name: "name", label: "Package name" },
                { name: "description", label: "Short description", textarea: true, hint: "Shown on cards and at the top of the package page." },
                { name: "body", label: "Full description (package page)", textarea: true, hint: "Blank line = new paragraph. Start a line with “## ” for a heading or “- ” for a bullet." },
                { name: "freeLine", label: "Free extra line", hint: "Optional. Shown with a gift icon, e.g. “Complimentary extras on excursions”." },
                { name: "duration", label: "Duration (comparison table)", hint: "e.g. 5 days / 4 nights" },
                { name: "accommodation", label: "Accommodation (comparison table)" },
                { name: "excursions", label: "Excursions (comparison table)" },
                { name: "seoTitle", label: "Google title (SEO)", hint: "Optional. The blue title in Google results, about 50–60 characters. Empty uses the name." },
                { name: "seoDescription", label: "Google description (SEO)", textarea: true, hint: "Optional. The grey text under the title in Google, about 140–155 characters. Empty uses the short description." },
              ]}
              lists={[
                { name: "inc", label: "What’s included", hint: "One item per line.", values: p?.inclusions ?? {} },
                { name: "exc", label: "Not included", hint: "One item per line.", values: p?.excluded ?? {} },
                { name: "itin", label: "Itinerary (day by day)", hint: "One day per line: Day title | what happens that day", values: itineraryToLists(p?.itinerary), rows: 6 },
              ]}
            />
          </div>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Price & display")}</h2>
              <div className="grid g2">
                <label className="f">{t("Price from")}<small>{t("Per person. Leave empty to show $XXX.")}</small><input type="number" step="0.01" min="0" name="priceFrom" defaultValue={p?.priceFrom ?? ""} /></label>
                <label className="f">{t("Currency")}<small>{t("USD, EUR, EGP…")}</small><input name="currency" defaultValue={p?.currency ?? "USD"} maxLength={3} /></label>
              </div>
              <label className="check"><input type="checkbox" name="priceIsExample" defaultChecked={p?.priceIsExample ?? true} /> {t("Show “Example price” label")}</label>
              <div className="grid g2">
                <label className="f">{t("Label on photo")}
                  <select name="tag" defaultValue={p?.tag ?? "none"}>
                    <option value="none">{t("None")}</option><option value="new">{t("New")}</option><option value="popular">{t("Popular")}</option><option value="placeholder">{t("Placeholder")}</option>
                  </select>
                </label>
                <label className="f">{t("Order")}<small>{t("Lower shows first")}</small><input type="number" name="sort" defaultValue={p?.sort ?? 0} /></label>
              </div>
              <label className="check"><input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} /> {t("Highlight this package (dark card, “Book now” button)")}</label>
              <label className="check"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> {t("Show on website")}</label>
              <label className="f">{t("URL name (slug)")}<small>{t("Used in booking requests, e.g. basic")}</small><input name="slug" defaultValue={p?.slug ?? ""} required pattern="[a-z0-9-]+" /></label>
            </div>
            <div className="card grid"><ImageField name="imageUrl" label="Main photo" value={p?.imageUrl} /><PhotosField name="photos" label="More photos" value={p?.photos} /></div>
            <SubmitButton>{t("Save package")}</SubmitButton>
          </div>
        </div>
      </form>
      {p && (
        <form action={deletePackage} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message="Delete this package from the website?">{t("Delete package")}</ConfirmButton>
        </form>
      )}
    </>
  );
}
