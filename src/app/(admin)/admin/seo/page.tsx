import { like } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { siteUrl } from "@/lib/data";
import { SEO_PAGES } from "@/lib/seo";
import { saveSeo } from "../actions";
import { Notice, SubmitButton, ImageField, LocaleFields } from "@/components/admin/Forms";

export default async function SeoPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession();
  const sp = await searchParams;
  const [rows, texts] = await Promise.all([db.select().from(s.settings), db.select().from(s.content).where(like(s.content.key, "seo.%"))]);
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""])) as Record<string, string>;
  const values: Record<string, Record<string, string>> = {};
  for (const r of texts) (values[r.locale] ??= {})[r.key.slice(4)] = r.value ?? "";
  const base = siteUrl();
  const home = { title: values.en?.["home.title"] || "Oser Tours", desc: values.en?.["home.desc"] || "" };
  const input = (name: string, label: string, hint?: string, placeholder?: string) => (
    <label className="f">{t(label)}{hint && <small>{t(hint)}</small>}<input name={name} defaultValue={v[name] ?? ""} placeholder={placeholder} /></label>
  );
  const links = [
    { href: "https://search.google.com/search-console", label: "Google Search Console" },
    { href: `${base}/sitemap.xml`, label: "Sitemap (for Search Console)" },
    { href: `${base}/robots.txt`, label: "robots.txt" },
    { href: `https://search.google.com/test/rich-results?url=${encodeURIComponent(`${base}/en/packages/basic`)}`, label: "Rich results test (a package page)" },
    { href: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(`${base}/en`)}`, label: "PageSpeed test (speed score)" },
    { href: "https://www.bing.com/webmasters", label: "Bing Webmaster Tools" },
  ];
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top"><div><h1>{t("SEO & Google")}</h1><p className="sub">{t("How the website appears in Google, in every language.")}</p></div></div>
      <form action={saveSeo}>
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Google preview (home page, English)")}</h2>
              <div className="serp">
                <div className="serp-url">{base.replace(/^https?:\/\//, "")} › en</div>
                <div className="serp-title">{home.title}</div>
                <div className="serp-desc">{home.desc}</div>
              </div>
              <p className="muted" style={{ margin: 0 }}>{t("Google sometimes rewrites titles and descriptions; this is how it should look.")}</p>
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Page titles & descriptions")}</h2>
              <p className="muted" style={{ marginTop: "-.4rem" }}>{t("Title: about 50–60 characters, with the main keyword first. Description: about 140–155 characters that make people click. Empty uses the page heading. Packages, experiences, guides and policies have their own Google fields on their edit page.")}</p>
              <LocaleFields
                values={values}
                fields={SEO_PAGES.flatMap((p) => [
                  { name: `${p.key}.title`, label: `${p.label}: Google title` },
                  { name: `${p.key}.desc`, label: `${p.label}: Google description`, textarea: true },
                ])}
              />
            </div>
          </div>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Google Search Console")}</h2>
              {input("googleVerification", "Google verification code", "Search Console → Add property → URL prefix → HTML tag. Paste the whole tag or just the code.", '<meta name="google-site-verification" content="…">')}
              {input("bingVerification", "Bing verification code (optional)", "Bing Webmaster Tools → HTML Meta Tag. Paste the tag or the code.")}
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Google Analytics (optional)")}</h2>
              {input("gaId", "Measurement ID", "Google Analytics → Admin → Data streams → Web. Looks like G-XXXXXXXXXX. Empty = no tracking. If you add it, mention Google Analytics in the privacy policy.", "G-XXXXXXXXXX")}
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Sharing & visibility")}</h2>
              <ImageField name="seoImage" label="Default share image (WhatsApp, Facebook…)" value={v.seoImage} />
              <p className="muted" style={{ margin: 0 }}>{t("1200 × 630 px. Empty uses the photo with the logo. Packages, experiences and guides use their own photo.")}</p>
              <label className="check"><input type="checkbox" name="seoNoindex" defaultChecked={v.seoNoindex === "1"} /> {t("Hide the whole website from Google (only while testing)")}</label>
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Useful links")}</h2>
              <ul className="link-list">
                {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener">{t(l.label)} ↗</a></li>)}
              </ul>
            </div>
            <SubmitButton>{t("Save SEO")}</SubmitButton>
          </div>
        </div>
      </form>
    </>
  );
}
