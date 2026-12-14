import type { Metadata } from "next";
import { seoMeta, entitySeo } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadPage } from "@/lib/page";
import { formatDate } from "@/lib/data";
import { pick } from "@/lib/i18n";
import { PageHero, RichText } from "@/components/site/parts";

type P = { params: Promise<{ locale: string; slug: string }> };

async function load(params: P["params"]) {
  const { slug } = await params;
  const ctx = await loadPage(params);
  const page = ctx.site.pages.find((x) => x.slug === slug);
  if (!page) notFound();
  return { ...ctx, page };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { page, locale, site } = await load(params);
  const seo = entitySeo(page.i18n, locale, pick(page.i18n, locale, "title"), pick(page.i18n, locale, "body"));
  return seoMeta({ site, locale, path: `/policies/${page.slug}`, ...seo });
}

export default async function PolicyPage({ params }: P) {
  const { locale, site, t, page } = await load(params);
  const title = pick(page.i18n, locale, "title");
  const others = site.pages.filter((p) => p.id !== page.id);
  return (
    <main>
      <PageHero
        image={site.settings.heroImage}
        title={title}
        lead={`${t("pol.updated")} ${formatDate(page.updatedAt, locale)}`}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: title }]}
      />
      <section className="section">
        <div className="container policy-grid">
          <article>
            <RichText text={pick(page.i18n, locale, "body")} className="prose article" />
          </article>
          {others.length > 0 && (
            <aside className="policy-side">
              <h2>{t("foot.legal")}</h2>
              <ul>
                {site.pages.map((p) => (
                  <li key={p.id}>
                    {p.id === page.id ? <b>{pick(p.i18n, locale, "title")}</b> : <Link href={`/${locale}/policies/${p.slug}`}>{pick(p.i18n, locale, "title")}</Link>}
                  </li>
                ))}
              </ul>
              <Link href={`/${locale}/contact`} className="btn btn-outline">{t("d.ask")}</Link>
            </aside>
          )}
        </div>
      </section>
    </main>
  );
}
