import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { seoMeta, entitySeo, tripLd, breadcrumbLd } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadPage } from "@/lib/page";
import { formatPrice } from "@/lib/data";
import { pick, pickList } from "@/lib/i18n";
import { Icon } from "@/components/site/Icons";
import { PageHero, PackageCard, RichText, SectionHead } from "@/components/site/parts";

type P = { params: Promise<{ locale: string; slug: string }> };

async function load(params: P["params"]) {
  const { slug } = await params;
  const ctx = await loadPage(params);
  const p = ctx.site.packages.find((x) => x.slug === slug);
  if (!p) notFound();
  return { ...ctx, p };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p, locale, site } = await load(params);
  const seo = entitySeo(p.i18n, locale, pick(p.i18n, locale, "name"), pick(p.i18n, locale, "description"));
  return seoMeta({ site, locale, path: `/packages/${p.slug}`, ...seo, image: p.imageUrl });
}

export default async function PackageDetail({ params }: P) {
  const { locale, site, t, currency, p } = await load(params);
  const name = pick(p.i18n, locale, "name");
  const price = formatPrice(p.priceFrom, p.currency || currency, locale);
  const included = pickList(p.inclusions, locale);
  const excluded = pickList(p.excluded, locale);
  const itinerary = (p.itinerary?.[locale]?.length ? p.itinerary[locale] : p.itinerary?.en) ?? [];
  const photos = [p.imageUrl, ...(p.photos ?? [])].filter(Boolean);
  const free = pick(p.i18n, locale, "freeLine");
  const facts = [
    { k: "cmp.r1", v: pick(p.i18n, locale, "duration") },
    { k: "cmp.r2", v: pick(p.i18n, locale, "accommodation") },
    { k: "cmp.r3", v: pick(p.i18n, locale, "excursions") },
  ].filter((f) => f.v);
  const others = site.packages.filter((x) => x.id !== p.id).slice(0, 3);

  return (
    <main>
      <JsonLd data={tripLd({ name, description: pick(p.i18n, locale, "body") || pick(p.i18n, locale, "description"), url: `/${locale}/packages/${p.slug}`, image: p.imageUrl, images: p.photos ?? [], price: p.priceFrom, currency: p.currency || currency, itinerary })} />
      <JsonLd data={breadcrumbLd([{ name: t("nav.home"), path: `/${locale}` }, { name: t("nav.packages"), path: `/${locale}/packages` }, { name, path: `/${locale}/packages/${p.slug}` }])} />
      <PageHero
        image={p.imageUrl || site.settings.heroImage}
        eyebrow={t("pk.eyebrow")}
        title={name}
        lead={pick(p.i18n, locale, "description")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { href: `/${locale}/packages`, label: t("nav.packages") }, { label: name }]}
      />
      <section className="section">
        <div className="container detail-grid">
          <div className="detail-main">
            <h2>{t("d.overview")}</h2>
            <RichText text={pick(p.i18n, locale, "body") || pick(p.i18n, locale, "description")} />

            {itinerary.length > 0 && (
              <div className="detail-block reveal">
                <h2>{t("d.itinerary")}</h2>
                <ol className="timeline">
                  {itinerary.map((d, i) => (
                    <li key={i}>
                      <span className="day">{locale === "zh" ? `${t("d.day")}${i + 1}天` : locale === "ja" ? `${i + 1}${t("d.day")}` : `${t("d.day")} ${i + 1}`}</span>
                      <h3>{d.title}</h3>
                      {d.text && <p>{d.text}</p>}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {(included.length > 0 || excluded.length > 0) && (
              <div className="detail-block inc-grid reveal">
                {included.length > 0 && (
                  <div>
                    <h3>{t("d.included")}</h3>
                    <ul className="inc-list">
                      {included.map((x, i) => <li key={i}><Icon name="check" /><span>{x}</span></li>)}
                      {free && <li className="free"><Icon name="gift" /><span>{free}</span></li>}
                    </ul>
                  </div>
                )}
                {excluded.length > 0 && (
                  <div>
                    <h3>{t("d.excluded")}</h3>
                    <ul className="inc-list ex">
                      {excluded.map((x, i) => <li key={i}><Icon name="close" /><span>{x}</span></li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {photos.length > 1 && (
              <div className="detail-block reveal">
                <h2>{t("d.photos")}</h2>
                <div className="gallery photo-grid">
                  {photos.map((src, i) => (
                    <figure key={i} className="g normal"><div className="media" data-label=""><img loading="lazy" src={src} alt={name} /></div></figure>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="book-card">
            <small>{t("from")}</small>
            <div className="book-price" dir="ltr">{price ?? "$XXX"}<span> {t("perPerson")}</span></div>
            {(p.priceIsExample || !price) && <span className="ph">{t("examplePrice")}</span>}
            {facts.length > 0 && (
              <dl className="facts">
                {facts.map((f) => (<div key={f.k}><dt>{t(f.k)}</dt><dd>{f.v}</dd></div>))}
              </dl>
            )}
            <button className="btn btn-primary" data-book={p.slug}>{t("d.bookThis")}</button>
            <Link className="btn btn-outline" href={`/${locale}/contact`}>{t("d.ask")}</Link>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <SectionHead title={t("d.otherPackages")} action={<Link href={`/${locale}/packages`} className="btn btn-outline">{t("d.backPackages")}</Link>} />
            <div className="packages-grid">
              {others.map((o, i) => <PackageCard key={o.id} p={o} locale={locale} t={t} currency={currency} i={i} />)}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
