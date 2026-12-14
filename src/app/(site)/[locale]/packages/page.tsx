import type { Metadata } from "next";
import { staticPageMeta } from "@/lib/seo";
import { loadPage } from "@/lib/page";
import { PageHero, PackageCard, CompareTable, CtaBand } from "@/components/site/parts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site, locale, t } = await loadPage(params);
  return staticPageMeta(site, locale, "packages", { title: t("pg.packages.title"), description: t("pg.packages.lead"), image: site.packages[0]?.imageUrl });
}

export default async function PackagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t, currency } = await loadPage(params);
  const { packages, settings } = site;
  return (
    <main>
      <PageHero
        image={packages[0]?.imageUrl || settings.heroImage}
        eyebrow={t("pk.eyebrow")}
        title={t("pg.packages.title")}
        lead={t("pg.packages.lead")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: t("nav.packages") }]}
      />
      <section className="section">
        <div className="container">
          <div className="packages-grid">
            {packages.map((p, i) => <PackageCard key={p.id} p={p} locale={locale} t={t} currency={currency} i={i} />)}
          </div>
          {packages.length > 1 && (
            <div style={{ marginTop: "4rem" }} className="reveal">
              <h2>{t("pk.compare")}</h2>
              <CompareTable packages={packages} locale={locale} t={t} currency={currency} />
            </div>
          )}
        </div>
      </section>
      <CtaBand locale={locale} t={t} />
    </main>
  );
}
