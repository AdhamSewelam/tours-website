import type { Metadata } from "next";
import { staticPageMeta } from "@/lib/seo";
import { loadPage } from "@/lib/page";
import { PageHero, RichText, WhyGrid, CtaBand, TrustSection } from "@/components/site/parts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site, locale, t } = await loadPage(params);
  return staticPageMeta(site, locale, "about", { title: t("pg.about.title"), description: t("about.lead"), image: site.settings.aboutImage });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t } = await loadPage(params);
  const { settings } = site;
  return (
    <main>
      <PageHero
        image={settings.aboutImage || settings.complimentaryImage || settings.heroImage}
        eyebrow={settings.brandName || t("brand")}
        title={t("pg.about.title")}
        lead={t("about.lead")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: t("nav.about") }]}
      />
      <section className="section">
        <div className="container about-grid">
          <div className="reveal">
            <span className="eyebrow">{t("about.storyTitle")}</span>
            <RichText text={t("about.story")} className="prose lead-prose" />
          </div>
          <div className="about-visual reveal d1">
            <div className="media" data-label="">
              {(settings.aboutImage || settings.heroImage) && <img loading="lazy" src={settings.aboutImage || settings.heroImage} alt="" />}
            </div>
          </div>
        </div>
      </section>
      <section className="section comp">
        <div className="container">
          <div className="reveal" style={{ textAlign: "center", maxWidth: 720, marginInline: "auto" }}>
            <span className="eyebrow">{t("why.eyebrow")}</span>
            <h2>{t("about.valuesTitle")}</h2>
            <p className="lead" style={{ marginInline: "auto" }}>{t("why.lead")}</p>
          </div>
          <WhyGrid t={t} />
        </div>
      </section>
      <TrustSection settings={settings} t={t} />
      <CtaBand locale={locale} t={t} />
    </main>
  );
}
