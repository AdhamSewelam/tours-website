import type { Metadata } from "next";
import { staticPageMeta } from "@/lib/seo";
import Link from "next/link";
import { loadPage } from "@/lib/page";
import { pick } from "@/lib/i18n";
import { PageHero, RichText } from "@/components/site/parts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site, locale, t } = await loadPage(params);
  return staticPageMeta(site, locale, "faq", { title: t("pg.faq.title"), description: t("faq.lead"), image: null });
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t } = await loadPage(params);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: site.faqs.map((f) => ({
      "@type": "Question",
      name: pick(f.i18n, locale, "question"),
      acceptedAnswer: { "@type": "Answer", text: pick(f.i18n, locale, "answer") },
    })),
  };
  return (
    <main>
      <PageHero
        image={site.settings.balloonImage || site.settings.heroImage}
        title={t("pg.faq.title")}
        lead={t("faq.lead")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: t("nav.faq") }]}
      />
      <section className="section">
        <div className="container narrow">
          <div className="faq-list">
            {site.faqs.map((f, i) => (
              <details key={f.id} className="faq reveal" open={i === 0}>
                <summary>{pick(f.i18n, locale, "question")}</summary>
                <RichText text={pick(f.i18n, locale, "answer")} />
              </details>
            ))}
          </div>
          <div className="faq-more reveal">
            <h2>{t("faq.more")}</h2>
            <Link href={`/${locale}/contact`} className="btn btn-primary">{t("cta.contact")}</Link>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
