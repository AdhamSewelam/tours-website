import type { Metadata } from "next";
import { staticPageMeta } from "@/lib/seo";
import { loadPage } from "@/lib/page";
import { PageHero, PostCard } from "@/components/site/parts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site, locale, t } = await loadPage(params);
  return staticPageMeta(site, locale, "blog", { title: t("pg.blog.title"), description: t("blog.lead"), image: site.posts[0]?.coverUrl });
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t } = await loadPage(params);
  return (
    <main>
      <PageHero
        image={site.posts[0]?.coverUrl || site.settings.heroImage}
        eyebrow={site.settings.brandName || t("brand")}
        title={t("pg.blog.title")}
        lead={t("blog.lead")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: t("nav.blog") }]}
      />
      <section className="section">
        <div className="container">
          {site.posts.length === 0 ? (
            <p className="lead" style={{ textAlign: "center", marginInline: "auto" }}>{t("blog.empty")}</p>
          ) : (
            <div className="post-grid">{site.posts.map((p) => <PostCard key={p.id} p={p} locale={locale} t={t} />)}</div>
          )}
        </div>
      </section>
    </main>
  );
}
