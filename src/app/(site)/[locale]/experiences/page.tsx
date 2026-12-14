import type { Metadata } from "next";
import { staticPageMeta } from "@/lib/seo";
import { loadPage } from "@/lib/page";
import { PageHero, ExperienceCard, CtaBand } from "@/components/site/parts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site, locale, t } = await loadPage(params);
  return staticPageMeta(site, locale, "experiences", { title: t("pg.experiences.title"), description: t("pg.experiences.lead"), image: site.experiences[0]?.imageUrl });
}

export default async function ExperiencesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t } = await loadPage(params);
  return (
    <main>
      <PageHero
        image={site.experiences[0]?.imageUrl || site.settings.heroImage}
        eyebrow={t("exp.eyebrow")}
        title={t("pg.experiences.title")}
        lead={t("pg.experiences.lead")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: t("nav.experiences") }]}
      />
      <section className="section">
        <div className="container">
          <div className="exp-grid exp-grid-3">
            {site.experiences.map((e, i) => <ExperienceCard key={e.id} e={e} locale={locale} t={t} i={i} />)}
          </div>
        </div>
      </section>
      <CtaBand locale={locale} t={t} />
    </main>
  );
}
