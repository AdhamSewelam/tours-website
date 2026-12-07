import { getSite, makeT, formatPrice } from "@/lib/data";
import { pick, pickList } from "@/lib/i18n";
import { IconSprite, Icon } from "@/components/site/Icons";
import { Header, PageEffects, BookingModal, LangLink } from "@/components/site/SiteClient";
import { LOCALES } from "@/lib/i18n";

const BADGE_KEY: Record<string, string> = {
  complimentary: "complimentary",
  free: "free",
  optional: "optional",
  tbc: "tbc",
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { settings, content, packages, experiences, extras, gallery } = await getSite();
  const t = makeT(content, locale);
  const brandName = settings.brandName || t("brand");
  const currency = settings.currency || "USD";
  const price = (v: string | null) => formatPrice(v, currency, locale);

  const balloon = experiences.find((e) => e.slug === "hot-air-balloon");
  const bookingOptions = [
    ...packages.map((p) => ({ value: p.slug, label: pick(p.i18n, locale, "name") })),
    ...experiences.filter((e) => e.badge === "optional").map((e) => ({ value: e.slug, label: pick(e.i18n, locale, "title") })),
    { value: "enquiry", label: t("opt.enquiry") },
  ];

  // Texts the client components need, resolved for this language.
  const labelKeys = [
    "nav.home", "nav.packages", "nav.excursions", "nav.experiences", "nav.about", "nav.contact", "bookNow",
    "m.title", "m.text", "m.pkg", "m.name", "m.date", "m.guests", "m.email", "m.message", "m.send",
    "toast.sent", "form.error.invalid", "form.error.rate", "form.error.server",
  ];
  const labels = Object.fromEntries(labelKeys.map((k) => [k, t(k)]));

  const contacts: { key: string; value: string; href?: string }[] = [
    { key: "foot.phone", value: settings.phone, href: settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : undefined },
    { key: "foot.wa", value: settings.whatsapp, href: settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : undefined },
    { key: "foot.email", value: settings.email, href: settings.email ? `mailto:${settings.email}` : undefined },
    { key: "foot.addr", value: settings.address },
  ];
  const socials = [
    { icon: "ig", url: settings.instagram, label: "Instagram" },
    { icon: "fb", url: settings.facebook, label: "Facebook" },
    { icon: "tt", url: settings.tiktok, label: "TikTok" },
    { icon: "wa", url: settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : "", label: "WhatsApp" },
  ];

  return (
    <>
      <IconSprite />
      <Header locale={locale} brand={{ name: brandName, sub: t("brandSub") }} labels={labels} />

      <main>
        {/* HERO */}
        <section className="hero" id="home">
          <div className="media" data-label="Egypt">
            {settings.heroImage && <img src={settings.heroImage} alt="" fetchPriority="high" />}
          </div>
          <div className="container hero-content">
            <span className="eyebrow">{t("hero.eyebrow")}</span>
            <h1 dangerouslySetInnerHTML={{ __html: t("hero.title") }} />
            <p>{t("hero.text")}</p>
            <div className="hero-ctas">
              <a href="#packages" className="btn btn-primary">
                <span>{t("hero.cta1")}</span>
                <Icon name="arrow" className="arrow" />
              </a>
              <a href="#experiences" className="btn btn-ghost">{t("hero.cta2")}</a>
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
          <div className="proto-note">
            <strong>{t("proto.label")}</strong> <span>{t("proto.text")}</span>
          </div>
        )}

        {/* PACKAGES */}
        <section className="section" id="packages">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <span className="eyebrow">{t("pk.eyebrow")}</span>
                <h2>{t("pk.title")}</h2>
                <p className="lead">{t("pk.lead")}</p>
              </div>
              <button className="btn btn-outline" id="compareBtn" aria-expanded="false">
                <span>{t("pk.compare")}</span>
                <Icon name="chev" />
              </button>
            </div>

            <div className="packages-grid">
              {packages.map((p, i) => {
                const pr = price(p.priceFrom);
                const free = pick(p.i18n, locale, "freeLine");
                const tag = p.tag === "new" ? t("pk.new") : p.tag === "placeholder" ? t("pk.placeholder") : p.tag === "popular" ? t("pk.popular") : "";
                return (
                  <article key={p.id} className={`pkg reveal${p.featured ? " featured" : " coming"}${i % 3 ? ` d${i % 3}` : ""}`} tabIndex={0}>
                    {tag && <span className={`pkg-tag${p.featured ? "" : " muted"}`}>{tag}</span>}
                    <div className="media" data-label={pick(p.i18n, locale, "name")}>
                      {p.imageUrl && <img loading="lazy" src={p.imageUrl} alt={pick(p.i18n, locale, "name")} />}
                    </div>
                    <div className="pkg-body">
                      <h3>{pick(p.i18n, locale, "name")}</h3>
                      <p>{pick(p.i18n, locale, "description")}</p>
                      <ul className="pkg-list">
                        {pickList(p.inclusions, locale).map((inc, j) => (
                          <li key={j}><Icon name="check" /><span>{inc}</span></li>
                        ))}
                        {free && (
                          <li><Icon name="gift" /><span className="free">{free}</span></li>
                        )}
                      </ul>
                      <div className="pkg-foot">
                        <div className="price">
                          <small>{t("from")}</small>
                          <strong dir="ltr">{pr ?? "$XXX"}</strong> <span>{t("perPerson")}</span>
                          {(p.priceIsExample || !pr) && (
                            <>
                              <br />
                              <span className="ph">{t("examplePrice")}</span>
                            </>
                          )}
                        </div>
                        <button className={`btn ${p.featured ? "btn-primary" : "btn-outline"}`} data-book={p.slug}>
                          {p.featured ? t("bookNow") : t("details")}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="compare" id="compare">
              <div className="compare-scroll">
                <table>
                  <thead>
                    <tr>
                      <th></th>
                      {packages.map((p) => <th key={p.id}>{pick(p.i18n, locale, "name")}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        ["cmp.r1", "duration"],
                        ["cmp.r2", "accommodation"],
                        ["cmp.r3", "excursions"],
                      ] as const
                    ).map(([label, field]) => (
                      <tr key={label}>
                        <td>{t(label)}</td>
                        {packages.map((p) => {
                          const v = pick(p.i18n, locale, field);
                          return <td key={p.id} className={v ? "" : "c"}>{v || t("tbcShort")}</td>;
                        })}
                      </tr>
                    ))}
                    <tr>
                      <td>{t("cmp.r4")}</td>
                      {packages.map((p) =>
                        pick(p.i18n, locale, "freeLine") ? (
                          <td key={p.id} className="tick">{t("cmp.yes")}</td>
                        ) : (
                          <td key={p.id} className="c">{t("tbcShort")}</td>
                        ),
                      )}
                    </tr>
                    <tr>
                      <td>{t("cmp.r5")}</td>
                      {packages.map((p) => <td key={p.id} className="c">{t("cmp.opt")}</td>)}
                    </tr>
                    <tr>
                      <td>{t("cmp.r6")}</td>
                      {packages.map((p) => <td key={p.id}>{price(p.priceFrom) ?? "$XXX"}</td>)}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* COMPLIMENTARY */}
        <section className="section comp" id="complimentary">
          <div className="container comp-grid">
            <div className="comp-visual reveal">
              <div className="media" data-label={t("comp.eyebrow")}>
                {settings.complimentaryImage && <img loading="lazy" src={settings.complimentaryImage} alt="" />}
              </div>
              <div className="comp-badge">
                <span className="ic"><Icon name="gift" /></span>
                <div>
                  <strong>{t("comp.badgeT")}</strong>
                  <span>{t("comp.badgeS")}</span>
                </div>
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
                        <h4>
                          <span>{pick(x.i18n, locale, "title")}</span>
                          <span className="badge-free">{t(x.badge)}</span>
                        </h4>
                        <p>
                          {pick(x.i18n, locale, "description")}
                          {note && <span className="ph">{note}</span>}
                        </p>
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
            <div className="section-head reveal">
              <div>
                <span className="eyebrow">{t("exp.eyebrow")}</span>
                <h2>{t("exp.title")}</h2>
              </div>
              <p className="lead">{t("exp.lead")}</p>
            </div>
            <div className="exp-grid">
              {experiences.map((e, i) => (
                <article key={e.id} className={`exp reveal${i % 4 ? ` d${i % 4}` : ""}`}>
                  <div className="media" data-label={pick(e.i18n, locale, "title")}>
                    {e.imageUrl && <img loading="lazy" src={e.imageUrl} alt={pick(e.i18n, locale, "title")} />}
                  </div>
                  <div className="exp-body">
                    {e.badge !== "none" && (
                      <span className={`badge-free${e.badge === "optional" || e.badge === "tbc" ? " badge-opt" : ""}`}>
                        {t(BADGE_KEY[e.badge])}
                      </span>
                    )}
                    <h3>{pick(e.i18n, locale, "title")}</h3>
                    <p>{pick(e.i18n, locale, "description")}</p>
                    <a href={e.linkTarget || "#experiences"} className="exp-link">
                      <span>{t("learnMore")}</span>
                      <Icon name="arrow" />
                    </a>
                  </div>
                </article>
              ))}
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
                  <strong dir="ltr">{price(settings.balloonPrice) ?? "$XX"}</strong> <span>{t("perPerson")}</span>
                  <br />
                  <span className="ph">{t("priceTbc")}</span>
                </div>
                <button className="btn btn-primary" data-book={balloon?.slug ?? "enquiry"}>
                  <span>{t("bal.cta")}</span>
                  <Icon name="arrow" className="arrow" />
                </button>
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
            <div className="why-grid">
              {(["star", "heart", "tag", "compass"] as const).map((icon, i) => (
                <div key={icon} className={`why reveal${i ? ` d${i}` : ""}`}>
                  <span className="ic"><Icon name={icon} /></span>
                  <h3>{t(`why.${i + 1}.t`)}</h3>
                  <p>{t(`why.${i + 1}.d`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* GALLERY */}
        {gallery.length > 0 && (
          <section className="section" id="gallery" style={{ paddingTop: 0 }}>
            <div className="container">
              <div className="section-head reveal">
                <div>
                  <span className="eyebrow">{t("gal.eyebrow")}</span>
                  <h2>{t("gal.title")}</h2>
                </div>
              </div>
              <div className="gallery reveal">
                {gallery.map((g) => (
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

        {/* CTA */}
        <section className="container" id="cta">
          <div className="cta reveal">
            <div>
              <span className="eyebrow" style={{ color: "#f0c9a8" }}>{t("cta.eyebrow")}</span>
              <h2>{t("cta.title")}</h2>
              <p>{t("cta.text")}</p>
            </div>
            <div className="cta-actions">
              <a href="#packages" className="btn btn-primary">
                <span>{t("hero.cta1")}</span>
                <Icon name="arrow" className="arrow" />
              </a>
              <button className="btn btn-outline" data-book="enquiry">{t("cta.contact")}</button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="contact">
        <div className="container">
          <div className="foot-grid">
            <div>
              <a href="#home" className="logo">
                <span className="logo-mark"><Icon name="pyr" /></span>
                <span className="logo-text">
                  {brandName}
                  <small>{t("brandSub")}</small>
                </span>
              </a>
              <p style={{ fontSize: ".9rem", maxWidth: "34ch" }}>{t("foot.about")}</p>
              <div className="socials">
                {socials.map((s) => (
                  <a key={s.icon} href={s.url || "#"} aria-label={s.label} target={s.url ? "_blank" : undefined} rel="noopener noreferrer">
                    <Icon name={s.icon} />
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4>{t("foot.explore")}</h4>
              <ul>
                <li><a href="#packages">{t("nav.packages")}</a></li>
                <li><a href="#complimentary">{t("nav.excursions")}</a></li>
                <li><a href="#experiences">{t("nav.experiences")}</a></li>
                <li><a href="#balloon">{balloon ? pick(balloon.i18n, locale, "title") : t("bal.eyebrow")}</a></li>
              </ul>
            </div>
            <div>
              <h4>{t("nav.contact")}</h4>
              <ul>
                {contacts.map((c) => (
                  <li key={c.key}>
                    {c.value ? (
                      c.href ? <a className="contact-link" href={c.href} dir="ltr">{c.value}</a> : <span>{c.value}</span>
                    ) : (
                      <span className="ph">{t(c.key)}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>{t("foot.lang")}</h4>
              <div className="foot-lang">
                {LOCALES.map((l) => (
                  <LangLink key={l.code} code={l.code} current={locale}>
                    {l.label}
                  </LangLink>
                ))}
              </div>
            </div>
          </div>
          <div className="foot-bottom">
            <span>
              © {new Date().getFullYear()} {brandName}. {t("foot.rights")}
            </span>
            {settings.footerCredit && <span>{settings.footerCredit}</span>}
          </div>
        </div>
      </footer>

      <BookingModal locale={locale} options={bookingOptions} labels={labels} />
      <PageEffects />
    </>
  );
}
