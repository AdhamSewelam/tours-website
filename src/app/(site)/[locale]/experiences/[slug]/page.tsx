import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { seoMeta, entitySeo, tripLd, breadcrumbLd } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadPage } from "@/lib/page";
import { formatPrice } from "@/lib/data";
import { pick, pickList } from "@/lib/i18n";
import { Icon } from "@/components/site/Icons";
import { PageHero, ExperienceCard, RichText, SectionHead } from "@/components/site/parts";

type P = { params: Promise<{ locale: string; slug: string }> };

async function load(params: P["params"]) {
  const { slug } = await params;
  const ctx = await loadPage(params);
  const e = ctx.site.experiences.find((x) => x.slug === slug);
  if (!e) notFound();
  return { ...ctx, e };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { e, locale, site } = await load(params);
  const seo = entitySeo(e.i18n, locale, pick(e.i18n, locale, "title"), pick(e.i18n, locale, "description"));
  return seoMeta({ site, locale, path: `/experiences/${e.slug}`, ...seo, image: e.imageUrl });
}

const BADGE_KEY: Record<string, string> = { complimentary: "complimentary", free: "free", optional: "optional", tbc: "tbc" };

export default async function ExperienceDetail({ params }: P) {
  const { locale, site, t, currency, e } = await load(params);
  const title = pick(e.i18n, locale, "title");
  const isBalloon = e.slug === "hot-air-balloon";
  const price = formatPrice(e.priceFrom || (isBalloon ? site.settings.balloonPrice : null), currency, locale);
  const highlights = pickList(e.highlights, locale);
  const photos = [e.imageUrl, ...(e.photos ?? [])].filter(Boolean);
  const facts = [
    { k: "d.duration", v: pick(e.i18n, locale, "duration") },
    { k: "d.location", v: pick(e.i18n, locale, "location") },
  ].filter((f) => f.v);
  const others = site.experiences.filter((x) => x.id !== e.id).slice(0, 3);
  const free = e.badge === "complimentary" || e.badge === "free";

  return (
    <main>
      <JsonLd data={tripLd({ name: title, description: pick(e.i18n, locale, "body") || pick(e.i18n, locale, "description"), url: `/${locale}/experiences/${e.slug}`, image: e.imageUrl, images: e.photos ?? [], price: e.priceFrom || (isBalloon ? site.settings.balloonPrice : null), currency })} />
      <JsonLd data={breadcrumbLd([{ name: t("nav.home"), path: `/${locale}` }, { name: t("nav.experiences"), path: `/${locale}/experiences` }, { name: title, path: `/${locale}/experiences/${e.slug}` }])} />
      <PageHero
        image={(isBalloon && site.settings.balloonImage) || e.imageUrl || site.settings.heroImage}
        eyebrow={e.badge !== "none" ? t(BADGE_KEY[e.badge]) : t("exp.eyebrow")}
        title={title}
        lead={pick(e.i18n, locale, "description")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { href: `/${locale}/experiences`, label: t("nav.experiences") }, { label: title }]}
      />
      <section className="section">
        <div className="container detail-grid">
          <div className="detail-main">
            <h2>{t("d.overview")}</h2>
            <RichText text={pick(e.i18n, locale, "body") || pick(e.i18n, locale, "description")} />
            {isBalloon && (
              <ul className="balloon-points dark">
                <li><Icon name="sun" /><span>{t("bal.p1")}</span></li>
                <li><Icon name="compass" /><span>{t("bal.p2")}</span></li>
                <li><Icon name="tag" /><span>{t("bal.p3")}</span></li>
              </ul>
            )}
            {highlights.length > 0 && (
              <div className="detail-block reveal">
                <h2>{t("d.highlights")}</h2>
                <ul className="inc-list">{highlights.map((h, i) => <li key={i}><Icon name="check" /><span>{h}</span></li>)}</ul>
              </div>
            )}
            {photos.length > 1 && (
              <div className="detail-block reveal">
                <h2>{t("d.photos")}</h2>
                <div className="gallery photo-grid">
                  {photos.map((src, i) => (
                    <figure key={i} className="g normal"><div className="media" data-label=""><img loading="lazy" src={src} alt={title} /></div></figure>
                  ))}
                </div>
              </div>
            )}
          </div>
          <aside className="book-card">
            {free ? (
              <div className="book-price">{t(BADGE_KEY[e.badge])}</div>
            ) : (
              <>
                <small>{t("from")}</small>
                <div className="book-price" dir="ltr">{price ?? t("d.priceOnRequest")}{price && <span> {t("perPerson")}</span>}</div>
                {price && <span className="ph">{t("priceTbc")}</span>}
              </>
            )}
            {isBalloon && <p className="muted-note">{t("bal.note")}</p>}
            {facts.length > 0 && (
              <dl className="facts">{facts.map((f) => (<div key={f.k}><dt>{t(f.k)}</dt><dd>{f.v}</dd></div>))}</dl>
            )}
            <button className="btn btn-primary" data-book={e.slug}>{t("d.bookThis")}</button>
            <Link className="btn btn-outline" href={`/${locale}/contact`}>{t("d.ask")}</Link>
          </aside>
        </div>
      </section>
      {others.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <SectionHead title={t("d.otherExperiences")} action={<Link href={`/${locale}/experiences`} className="btn btn-outline">{t("d.backExperiences")}</Link>} />
            <div className="exp-grid exp-grid-3">{others.map((o, i) => <ExperienceCard key={o.id} e={o} locale={locale} t={t} i={i} />)}</div>
          </div>
        </section>
      )}
    </main>
  );
}
