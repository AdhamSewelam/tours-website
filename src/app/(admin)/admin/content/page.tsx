import Link from "next/link";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { LOCALES, isLocale } from "@/lib/i18n";
import { CONTENT_SECTIONS } from "@/lib/admin-constants";
import { saveContent } from "../actions";
import { Notice, SubmitButton } from "@/components/admin/Forms";

const matches = (key: string, prefixes: string[]) => prefixes.some((p) => (p.endsWith(".") ? key.startsWith(p) : key === p));

export default async function Content({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const sp = await searchParams;
  const section = CONTENT_SECTIONS.find((x) => x.id === sp.section) ?? CONTENT_SECTIONS[0];
  const lang = isLocale(sp.lang) ? sp.lang : "en";
  const info = LOCALES.find((l) => l.code === lang)!;

  const rows = await db.select().from(s.content);
  const by: Record<string, Record<string, string>> = {};
  for (const r of rows) (by[r.key] ??= {})[r.locale] = r.value;
  const keys = Object.keys(by)
    .filter((k) => matches(k, section.prefixes))
    .sort();
  const missing = keys.filter((k) => !by[k][lang]).length;
  const href = (o: Record<string, string>) => `/admin/content?${new URLSearchParams({ section: section.id, lang, ...o })}`;

  return (
    <>
      <Notice searchParams={sp} />
      <div className="top">
        <div>
          <h1>{t("Site texts")}</h1>
          <p className="sub">{t("Headings, buttons and sentences across the website. Packages, experiences and gallery captions are edited on their own pages.")}</p>
        </div>
      </div>
      <div className="filters" style={{ marginBottom: ".6rem" }}>
        {CONTENT_SECTIONS.map((x) => (
          <Link key={x.id} href={href({ section: x.id })} className={x.id === section.id ? "on" : ""}>{t(x.label)}</Link>
        ))}
      </div>
      <div className="filters" style={{ marginBottom: "1rem" }}>
        {LOCALES.map((l) => (
          <Link key={l.code} href={href({ lang: l.code })} className={l.code === lang ? "on" : ""}>{l.label}</Link>
        ))}
      </div>
      <form action={saveContent} className="card" style={{ padding: 0, overflowX: "auto" }}>
        <input type="hidden" name="back" value={href({})} />
        <table className="content-table">
          <thead>
            <tr><th>{t("Key")}</th>{lang !== "en" && <th>{t("English (reference)")}</th>}<th>{info.label}{missing > 0 && <span className="muted"> · {missing} {t("empty (shows English)")}</span>}</th></tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k}>
                <td>{k}</td>
                {lang !== "en" && <td className="muted" style={{ maxWidth: 320 }}>{by[k].en}</td>}
                <td style={{ minWidth: 320 }}>
                  <textarea
                    name={`c.${k}.${lang}`}
                    defaultValue={by[k][lang] ?? ""}
                    dir={info.dir}
                    rows={Math.min(5, Math.ceil(((by[k][lang] ?? by[k].en ?? "").length || 1) / 60))}
                    placeholder={lang !== "en" ? by[k].en : ""}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: "1rem" }}><SubmitButton>{t("Save texts")}</SubmitButton></div>
      </form>
      <p className="muted">{t("Tip: in the hero title, wrap a word in <em>…</em> to show it in the accent color.")}</p>
    </>
  );
}
