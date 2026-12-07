import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession } from "@/lib/admin";
import { saveExperience, deleteExperience } from "../../actions";
import { LocaleFields, ImageField, SubmitButton, ConfirmButton } from "@/components/admin/Forms";

export default async function EditExperience({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const isNew = id === "new";
  const [e] = isNew ? [undefined] : await db.select().from(s.experiences).where(eq(s.experiences.id, Number(id)));
  if (!isNew && !e) notFound();
  return (
    <>
      <div className="top"><div><Link href="/admin/experiences" className="muted">← Experiences</Link><h1>{isNew ? "New experience" : `Edit: ${e?.i18n?.en?.title ?? e?.slug}`}</h1></div></div>
      <form action={saveExperience}>
        <input type="hidden" name="id" value={e?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="card">
            <h2>Texts</h2>
            <LocaleFields values={e?.i18n ?? {}} fields={[{ name: "title", label: "Title" }, { name: "description", label: "Description", textarea: true }]} />
          </div>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>Display</h2>
              <label className="f">Badge
                <select name="badge" defaultValue={e?.badge ?? "none"}>
                  <option value="none">None</option>
                  <option value="complimentary">Complimentary</option>
                  <option value="free">Free</option>
                  <option value="optional">Optional experience</option>
                  <option value="tbc">Details TBC</option>
                </select>
              </label>
              <div className="grid g2">
                <label className="f">&ldquo;Learn more&rdquo; goes to<small>#complimentary, #balloon, #gallery…</small><input name="linkTarget" defaultValue={e?.linkTarget ?? "#experiences"} /></label>
                <label className="f">Order<input type="number" name="sort" defaultValue={e?.sort ?? 0} /></label>
              </div>
              <label className="f">URL name (slug)<input name="slug" defaultValue={e?.slug ?? ""} required pattern="[a-z0-9-]+" /></label>
              <label className="check"><input type="checkbox" name="active" defaultChecked={e?.active ?? true} /> Show on website</label>
            </div>
            <div className="card"><ImageField name="imageUrl" label="Photo" value={e?.imageUrl} /></div>
            <SubmitButton>Save experience</SubmitButton>
          </div>
        </div>
      </form>
      {e && (
        <form action={deleteExperience} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={e.id} />
          <ConfirmButton>Delete experience</ConfirmButton>
        </form>
      )}
    </>
  );
}
