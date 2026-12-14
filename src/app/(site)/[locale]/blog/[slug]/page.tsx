import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { seoMeta, entitySeo, articleLd, breadcrumbLd } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadPage } from "@/lib/page";
import { formatDate } from "@/lib/data";
import { pick } from "@/lib/i18n";
import { Icon } from "@/components/site/Icons";
import { PageHero, RichText, PostCard, SectionHead, CtaBand } from "@/components/site/parts";

type P = { params: Promise<{ locale: string; slug: string }> };

async function load(params: P["params"]) {
  const { slug } = await params;
  const ctx = await loadPage(params);
  const post = ctx.site.posts.find((x) => x.slug === slug);
  if (!post) notFound();
  return { ...ctx, post };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { post, locale, site } = await load(params);
  const seo = entitySeo(post.i18n, locale, pick(post.i18n, locale, "title"), pick(post.i18n, locale, "excerpt"));
  return seoMeta({ site, locale, path: `/blog/${post.slug}`, ...seo, image: post.coverUrl, type: "article", publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : null });
}

export default async function BlogPost({ params }: P) {
  const { locale, site, t, post } = await load(params);
  const title = pick(post.i18n, locale, "title");
  const others = site.posts.filter((p) => p.id !== post.id).slice(0, 3);
  return (
    <main>
      <JsonLd data={articleLd({ title, description: pick(post.i18n, locale, "excerpt"), url: `/${locale}/blog/${post.slug}`, image: post.coverUrl, published: post.publishedAt ? new Date(post.publishedAt).toISOString() : null, locale })} />
      <JsonLd data={breadcrumbLd([{ name: t("nav.home"), path: `/${locale}` }, { name: t("nav.blog"), path: `/${locale}/blog` }, { name: title, path: `/${locale}/blog/${post.slug}` }])} />
      <PageHero
        image={post.coverUrl || site.settings.heroImage}
        eyebrow={formatDate(post.publishedAt, locale)}
        title={title}
        lead={pick(post.i18n, locale, "excerpt")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { href: `/${locale}/blog`, label: t("nav.blog") }, { label: title }]}
      />
      <section className="section">
        <div className="container narrow">
          <article>
            <RichText text={pick(post.i18n, locale, "body")} className="prose article" />
          </article>
          <p style={{ marginTop: "2.5rem" }}>
            <Link href={`/${locale}/blog`} className="text-link"><Icon name="arrow" className="flip" /> {t("blog.back")}</Link>
          </p>
        </div>
      </section>
      {others.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <SectionHead title={t("blog.latest")} />
            <div className="post-grid">{others.map((p) => <PostCard key={p.id} p={p} locale={locale} t={t} />)}</div>
          </div>
        </section>
      )}
      <CtaBand locale={locale} t={t} />
    </main>
  );
}
