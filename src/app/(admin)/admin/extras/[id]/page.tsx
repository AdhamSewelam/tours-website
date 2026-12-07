import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { ICON_NAMES } from "@/components/site/Icons";
import { saveExtra, deleteExtra } from "../../actions";
import { LocaleFields, SubmitButton, ConfirmButton } from "@/components/admin/Forms";

export default async function EditExtra({ params }: { params: Promise<{ id: string }> }) {
  const t = await getAdminT();
  await requireSession();
  const { id } = await params;
  const isNew = id === "new";
  const [x] = isNew ? [undefined] : await db.select().from(s.extras).where(eq(s.extras.id, Number(id)));
  if (!isNew && !x) notFound();
  return (
    <>
      <div className="top"><div><Link href="/admin/extras" className="muted">{t("← Free extras")}</Link><h1>{isNew ? t("New free extra") : `${t("Edit:")} ${x?.i18n?.en?.title ?? ""}`}</h1></div></div>
      <form action={saveExtra}>
        <input type="hidden" name="id" value={x?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="card">
            <h2>{t("Texts")}</h2>
            <LocaleFields
              values={x?.i18n ?? {}}
              fields={[
                { name: "title", label: "Title" },
                { name: "description", label: "Description", textarea: true },
                { name: "note", label: "Small note", hint: "Optional, shown as a tag, e.g. “Quantity TBC” or “2 bottles per person”." },
              ]}
            />
          </div>
          <div>
            <div className="card grid">
              <label className="f">{t("Badge")}
                <select name="badge" defaultValue={x?.badge ?? "free"}><option value="free">{t("Free")}</option><option value="complimentary">{t("Complimentary")}</option></select>
              </label>
              <label className="f">{t("Icon")}
                <select name="icon" defaultValue={x?.icon ?? "gift"}>{ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}</select>
              </label>
              <label className="f">{t("Order")}<input type="number" name="sort" defaultValue={x?.sort ?? 0} /></label>
              <label className="check"><input type="checkbox" name="active" defaultChecked={x?.active ?? true} /> {t("Show on website")}</label>
            </div>
            <SubmitButton>{t("Save")}</SubmitButton>
          </div>
        </div>
      </form>
      {x && (
        <form action={deleteExtra} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={x.id} />
          <ConfirmButton>{t("Delete")}</ConfirmButton>
        </form>
      )}
    </>
  );
}
