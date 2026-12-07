import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { saveFaq, deleteFaq } from "../../actions";
import { LocaleFields, SubmitButton, ConfirmButton, Notice } from "@/components/admin/Forms";

export default async function EditFaq({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const [f] = isNew ? [undefined] : await db.select().from(s.faqs).where(eq(s.faqs.id, Number(id)));
  if (!isNew && !f) notFound();
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top"><div><Link href="/admin/faq" className="muted">{t("← FAQ")}</Link><h1>{t(isNew ? "New question" : "Edit question")}</h1></div></div>
      <form action={saveFaq}>
        <input type="hidden" name="id" value={f?.id ?? ""} />
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="card">
            <LocaleFields values={f?.i18n ?? {}} fields={[{ name: "question", label: "Question" }, { name: "answer", label: "Answer", textarea: true }]} />
          </div>
          <div>
            <div className="card grid">
              <label className="f">{t("Order")}<input type="number" name="sort" defaultValue={f?.sort ?? 0} /></label>
              <label className="check"><input type="checkbox" name="active" defaultChecked={f?.active ?? true} /> {t("Show on website")}</label>
            </div>
            <SubmitButton>{t("Save question")}</SubmitButton>
          </div>
        </div>
      </form>
      {f && (
        <form action={deleteFaq} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={f.id} />
          <ConfirmButton>{t("Delete question")}</ConfirmButton>
        </form>
      )}
    </>
  );
}
