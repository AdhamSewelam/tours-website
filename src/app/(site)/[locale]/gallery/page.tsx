import type { Metadata } from "next";
import { loadPage } from "@/lib/page";
import { pick } from "@/lib/i18n";
import { PageHero, CtaBand } from "@/components/site/parts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { t } = await loadPage(params);
  return { title: t("pg.gallery.title"), description: t("gallery.lead") };
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t } = await loadPage(params);
  return (
    <main>
      <PageHero
        image={site.gallery[0]?.imageUrl || site.settings.heroImage}
        eyebrow={t("gal.eyebrow")}
        title={t("pg.gallery.title")}
        lead={t("gallery.lead")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: t("nav.gallery") }]}
      />
      <section className="section">
        <div className="container">
          <div className="gallery">
            {site.gallery.map((g) => (
              <figure key={g.id} className={`g ${g.size} reveal`}>
                <div className="media" data-label={pick(g.i18n, locale, "caption")}>
                  <img loading="lazy" src={g.imageUrl} alt={pick(g.i18n, locale, "caption")} />
                </div>
                <figcaption>{pick(g.i18n, locale, "caption")}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <CtaBand locale={locale} t={t} />
    </main>
  );
}
