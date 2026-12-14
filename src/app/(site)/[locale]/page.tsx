import type { Metadata } from "next";
import Link from "next/link";
import { staticPageMeta, brandOf } from "@/lib/seo";
import { formatPrice } from "@/lib/data";
import { pick } from "@/lib/i18n";
import { loadPage } from "@/lib/page";
import { Icon } from "@/components/site/Icons";
import { IntroVideo } from "@/components/site/SiteClient";
import { PackageCard, ExperienceCard, PostCard, SectionHead, CtaBand, WhyGrid } from "@/components/site/parts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site, locale, t } = await loadPage(params);
  return staticPageMeta(site, locale, "home", { title: `${brandOf(site)} — ${t("hero.eyebrow")}`, description: t("hero.text"), image: site.settings.seoImage || null });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t, currency } = await loadPage(params);
  const { settings, packages, experiences, extras, gallery, posts } = site;
  const balloon = experiences.find((e) => e.slug === "hot-air-balloon");
  const L = (p: string) => `/${locale}${p}`;
  const viewAll = (href: string) => (
    <Link href={href} className="btn btn-outline"><span>{t("viewAll")}</span><Icon name="arrow" className="arrow" /></Link>
  );

  return (
    <main>
      {/* HERO */}
      <section className="hero" id="home">
        <div className="media" data-label="">
          {settings.heroImage && <img src={settings.heroImage} alt="" fetchPriority="high" />}
        </div>
        <div className="container hero-content">
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1 dangerouslySetInnerHTML={{ __html: t("hero.title") }} />
          <p>{t("hero.text")}</p>
          <div className="hero-ctas">
            <Link href={L("/packages")} className="btn btn-primary"><span>{t("hero.cta1")}</span><Icon name="arrow" className="arrow" /></Link>
            <Link href={L("/experiences")} className="btn btn-ghost">{t("hero.cta2")}</Link>
          </div>
          <div className="hero-strip">
            <div><Icon name="gift" /><span>{t("strip.1")}</span></div>
            <div><Icon name="sail" /><span>{t("strip.2")}</span></div>
            <div><Icon name="water" /><span>{t("strip.3")}</span></div>
            <div><Icon name="balloon" /><span>{t("strip.4")}</span></div>
          </div>
        </div>
        <span className="scroll-cue">{t("scroll")}</span>
      </section>

      {settings.showPrototypeBanner === "1" && (
        <div className="proto-note"><strong>{t("proto.label")}</strong> <span>{t("proto.text")}</span></div>
      )}

      {/* INTRO VIDEO */}
      {settings.introVideo && (
        <section className="vid-section" id="intro">
          <div className="vid-marquee" aria-hidden="true">
            <div className="vid-row"><span>{t("vid.marquee")} {t("vid.marquee")} </span><span>{t("vid.marquee")} {t("vid.marquee")} </span></div>
            <div className="vid-row rev outline"><span>{t("vid.marquee")} {t("vid.marquee")} </span><span>{t("vid.marquee")} {t("vid.marquee")} </span></div>
          </div>
          <div className="container vid-grid">
            <div className="vid-copy reveal">
              <span className="eyebrow">{t("vid.eyebrow")}</span>
              <h2>{t("vid.title")}</h2>
              <p className="lead">{t("vid.text")}</p>
              <Link href={L("/contact")} className="btn btn-primary"><span>{t("vid.cta")}</span><Icon name="arrow" className="arrow" /></Link>
            </div>
            <div className="vid-stage reveal d1">
              <IntroVideo src={settings.introVideo} poster={settings.introPoster} labels={{ mute: t("vid.mute"), unmute: t("vid.unmute") }} />
            </div>
          </div>
        </section>
      )}

      {/* PACKAGES */}
      <section className="section" id="packages">
        <div className="container">
          <SectionHead eyebrow={t("pk.eyebrow")} title={t("pk.title")} lead={t("pk.lead")} action={viewAll(L("/packages"))} />
          <div className="packages-grid">
            {packages.slice(0, 3).map((p, i) => <PackageCard key={p.id} p={p} locale={locale} t={t} currency={currency} i={i} />)}
          </div>
        </div>
      </section>

      {/* COMPLIMENTARY */}
      <section className="section comp" id="complimentary">
        <div className="container comp-grid">
          <div className="comp-visual reveal">
            <div className="media" data-label="">
              {settings.complimentaryImage && <img loading="lazy" src={settings.complimentaryImage} alt="" />}
            </div>
            <div className="comp-badge">
              <span className="ic"><Icon name="gift" /></span>
              <div><strong>{t("comp.badgeT")}</strong><span>{t("comp.badgeS")}</span></div>
            </div>
          </div>
          <div className="reveal d1">
            <span className="eyebrow">{t("comp.eyebrow")}</span>
            <h2>{t("comp.title")}</h2>
            <p className="lead">{t("comp.lead")}</p>
            <div className="comp-items">
              {extras.map((x) => {
                const note = pick(x.i18n, locale, "note");
                return (
                  <div className="comp-item" key={x.id}>
                    <span className="ic"><Icon name={x.icon} /></span>
                    <div>
                      <h4><span>{pick(x.i18n, locale, "title")}</span><span className="badge-free">{t(x.badge)}</span></h4>
                      <p>{pick(x.i18n, locale, "description")}{note && <span className="ph">{note}</span>}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="fineprint">{t("comp.fine")}</p>
          </div>
        </div>
      </section>

      {/* EXPERIENCES */}
      <section className="section" id="experiences">
        <div className="container">
          <SectionHead eyebrow={t("exp.eyebrow")} title={t("exp.title")} lead={t("exp.lead")} action={viewAll(L("/experiences"))} />
          <div className="exp-grid">
            {experiences.slice(0, 4).map((e, i) => <ExperienceCard key={e.id} e={e} locale={locale} t={t} i={i} />)}
          </div>
        </div>
      </section>

      {/* BALLOON */}
      <section className="balloon" id="balloon">
        <div className="media" data-label="">
          {settings.balloonImage && <img loading="lazy" src={settings.balloonImage} alt="" />}
        </div>
        <div className="container">
          <div className="balloon-content reveal">
            <span className="eyebrow">{t("bal.eyebrow")}</span>
            <h2>{t("bal.title")}</h2>
            <p>{t("bal.text")}</p>
            <ul className="balloon-points">
              <li><Icon name="sun" /><span>{t("bal.p1")}</span></li>
              <li><Icon name="compass" /><span>{t("bal.p2")}</span></li>
              <li><Icon name="tag" /><span>{t("bal.p3")}</span></li>
            </ul>
            <div className="balloon-card">
              <div className="price">
                <small>{t("from")}</small>
                <strong dir="ltr">{formatPrice(balloon?.priceFrom || settings.balloonPrice, currency, locale) ?? "$XX"}</strong> <span>{t("perPerson")}</span>
                <br /><span className="ph">{t("priceTbc")}</span>
              </div>
              <button className="btn btn-primary" data-book={balloon?.slug ?? "enquiry"}><span>{t("bal.cta")}</span><Icon name="arrow" className="arrow" /></button>
              {balloon && <Link className="btn btn-ghost" href={L(`/experiences/${balloon.slug}`)}>{t("learnMore")}</Link>}
            </div>
            <p className="value-note"><Icon name="info" /><span>{t("bal.note")}</span></p>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="section" id="why">
        <div className="container">
          <div className="reveal" style={{ textAlign: "center", maxWidth: 720, marginInline: "auto" }}>
            <span className="eyebrow">{t("why.eyebrow")}</span>
            <h2>{t("why.title")}</h2>
            <p className="lead" style={{ marginInline: "auto" }}>{t("why.lead")}</p>
          </div>
          <WhyGrid t={t} />
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      {gallery.length > 0 && (
        <section className="section" id="gallery" style={{ paddingTop: 0 }}>
          <div className="container">
            <SectionHead eyebrow={t("gal.eyebrow")} title={t("gal.title")} action={viewAll(L("/gallery"))} />
            <div className="gallery reveal">
              {gallery.slice(0, 7).map((g) => (
                <figure key={g.id} className={`g ${g.size}`}>
                  <div className="media" data-label={pick(g.i18n, locale, "caption")}>
                    <img loading="lazy" src={g.imageUrl} alt={pick(g.i18n, locale, "caption")} />
                  </div>
                  <figcaption>{pick(g.i18n, locale, "caption")}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LATEST GUIDES */}
      {posts.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <SectionHead eyebrow={t("nav.blog")} title={t("blog.latest")} action={viewAll(L("/blog"))} />
            <div className="post-grid">
              {posts.slice(0, 3).map((p) => <PostCard key={p.id} p={p} locale={locale} t={t} />)}
            </div>
          </div>
        </section>
      )}

      <CtaBand locale={locale} t={t} />
    </main>
  );
}
