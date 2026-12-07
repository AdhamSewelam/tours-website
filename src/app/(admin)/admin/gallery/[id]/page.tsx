import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { saveGallery, deleteGallery } from "../../actions";
import { LocaleFields, ImageField, SubmitButton, ConfirmButton } from "@/components/admin/Forms";

export default async function EditGallery({ params }: { params: Promise<{ id: string }> }) {
  const t = await getAdminT();
  await requireSession();
  const { id } = await params;
  const isNew = id === "new";
  const [g] = isNew ? [undefined] : await db.select().from(s.gallery).where(eq(s.gallery.id, Number(id)));
  if (!isNew && !g) notFound();
  return (
    <>
      <div className="top"><div><Link href="/admin/gallery" className="muted">{t("← Gallery")}</Link><h1>{t(isNew ? "New photo" : "Edit photo")}</h1></div></div>
      <form action={saveGallery}>
        <input type="hidden" name="id" value={g?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="card"><ImageField name="imageUrl" label="Photo" value={g?.imageUrl} /></div>
          <div>
            <div className="card">
              <h2>{t("Caption")}</h2>
              <LocaleFields values={g?.i18n ?? {}} fields={[{ name: "caption", label: "Caption" }]} />
            </div>
            <div className="card grid">
              <label className="f">{t("Size in grid")}
                <select name="size" defaultValue={g?.size ?? "normal"}>
                  <option value="normal">{t("Normal")}</option><option value="large">{t("Large (2×2)")}</option><option value="tall">{t("Tall (1×2)")}</option><option value="wide">{t("Wide (2×1)")}</option>
                </select>
              </label>
              <label className="f">{t("Order")}<input type="number" name="sort" defaultValue={g?.sort ?? 0} /></label>
              <label className="check"><input type="checkbox" name="active" defaultChecked={g?.active ?? true} /> {t("Show on website")}</label>
            </div>
            <SubmitButton>{t("Save photo")}</SubmitButton>
          </div>
        </div>
      </form>
      {g && (
        <form action={deleteGallery} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={g.id} />
          <ConfirmButton>{t("Delete photo")}</ConfirmButton>
        </form>
      )}
    </>
  );
}
