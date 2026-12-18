import { trustItems, platformLinks } from "@/lib/trust";
import Link from "next/link";
import type { SiteData } from "@/lib/data";
import { formatPrice, formatDate } from "@/lib/data";
import { pick, pickList, LOCALES } from "@/lib/i18n";
import { Icon } from "./Icons";
import { LangLink } from "./SiteClient";
import { Logo } from "@/components/Logo";

type T = (key: string) => string;
type Pkg = SiteData["packages"][number];
type Exp = SiteData["experiences"][number];
type Post = SiteData["posts"][number];

const BADGE_KEY: Record<string, string> = { complimentary: "complimentary", free: "free", optional: "optional", tbc: "tbc" };

/** Dark photo banner at the top of every inner page. */
export function PageHero({
  image,
  eyebrow,
  title,
  lead,
  crumbs,
  children,
}: {
  image?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  crumbs?: { href?: string; label: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="page-hero">
      <div className="media" data-label="">
        {image && <img src={image} alt="" fetchPriority="high" />}
      </div>
      <div className="container page-hero-content">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={i}>
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, lead, action }: { eyebrow?: string; title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="section-head reveal">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function PackageCard({ p, locale, t, currency, i = 0 }: { p: Pkg; locale: string; t: T; currency: string; i?: number }) {
  const name = pick(p.i18n, locale, "name");
  const pr = formatPrice(p.priceFrom, p.currency || currency, locale);
  const free = pick(p.i18n, locale, "freeLine");
  const tag = p.tag === "new" ? t("pk.new") : p.tag === "placeholder" ? t("pk.placeholder") : p.tag === "popular" ? t("pk.popular") : "";
  const href = `/${locale}/packages/${p.slug}`;
  return (
    <article className={`pkg reveal${p.featured ? " featured" : " coming"}${i % 3 ? ` d${i % 3}` : ""}`}>
      {tag && <span className={`pkg-tag${p.featured ? "" : " muted"}`}>{tag}</span>}
      <Link href={href} className="media" data-label={name} tabIndex={-1} aria-hidden="true">
        {p.imageUrl && <img loading="lazy" src={p.imageUrl} alt={name} />}
      </Link>
      <div className="pkg-body">
        <h3><Link href={href}>{name}</Link></h3>
        <p>{pick(p.i18n, locale, "description")}</p>
        <ul className="pkg-list">
          {pickList(p.inclusions, locale).slice(0, 4).map((inc, j) => (
            <li key={j}><Icon name="check" /><span>{inc}</span></li>
          ))}
          {free && <li><Icon name="gift" /><span className="free">{free}</span></li>}
        </ul>
        <div className="pkg-foot">
          <div className="price">
            <small>{t("from")}</small>
            <strong dir="ltr">{pr ?? "$XXX"}</strong> <span>{t("perPerson")}</span>
            {(p.priceIsExample || !pr) && (<><br /><span className="ph">{t("examplePrice")}</span></>)}
          </div>
          <div className="pkg-actions">
            <Link href={href} className={`btn ${p.featured ? "btn-ghost" : "btn-outline"}`}>{t("details")}</Link>
            {p.featured && <button className="btn btn-primary" data-book={p.slug}>{t("bookNow")}</button>}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ExperienceCard({ e, locale, t, i = 0 }: { e: Exp; locale: string; t: T; i?: number }) {
  const title = pick(e.i18n, locale, "title");
  return (
    <Link href={`/${locale}/experiences/${e.slug}`} className={`exp reveal${i % 4 ? ` d${i % 4}` : ""}`}>
      <div className="media" data-label={title}>
        {e.imageUrl && <img loading="lazy" src={e.imageUrl} alt={title} />}
      </div>
      <div className="exp-body">
        {e.badge !== "none" && (
          <span className={`badge-free${e.badge === "optional" || e.badge === "tbc" ? " badge-opt" : ""}`}>{t(BADGE_KEY[e.badge])}</span>
        )}
        <h3>{title}</h3>
        <p>{pick(e.i18n, locale, "description")}</p>
        <span className="exp-link"><span>{t("learnMore")}</span><Icon name="arrow" /></span>
      </div>
    </Link>
  );
}

export function PostCard({ p, locale, t }: { p: Post; locale: string; t: T }) {
  const href = `/${locale}/blog/${p.slug}`;
  return (
    <article className="post-card reveal">
      <Link href={href} className="media" data-label="" tabIndex={-1} aria-hidden="true">
        {p.coverUrl && <img loading="lazy" src={p.coverUrl} alt="" />}
      </Link>
      <div className="post-body">
        <time dateTime={p.publishedAt ?? undefined}>{formatDate(p.publishedAt, locale)}</time>
        <h3><Link href={href}>{pick(p.i18n, locale, "title")}</Link></h3>
        <p>{pick(p.i18n, locale, "excerpt")}</p>
        <Link href={href} className="text-link">{t("blog.readMore")} <Icon name="arrow" /></Link>
      </div>
    </article>
  );
}

export function CompareTable({ packages, locale, t, currency }: { packages: Pkg[]; locale: string; t: T; currency: string }) {
  return (
    <div className="compare-scroll">
      <table>
        <thead>
          <tr><th></th>{packages.map((p) => <th key={p.id}>{pick(p.i18n, locale, "name")}</th>)}</tr>
        </thead>
        <tbody>
          {([["cmp.r1", "duration"], ["cmp.r2", "accommodation"], ["cmp.r3", "excursions"]] as const).map(([label, field]) => (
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
            {packages.map((p) => pick(p.i18n, locale, "freeLine")
              ? <td key={p.id} className="tick">{t("cmp.yes")}</td>
              : <td key={p.id} className="c">{t("tbcShort")}</td>)}
          </tr>
          <tr><td>{t("cmp.r5")}</td>{packages.map((p) => <td key={p.id} className="c">{t("cmp.opt")}</td>)}</tr>
          <tr>
            <td>{t("cmp.r6")}</td>
            {packages.map((p) => <td key={p.id} dir="ltr">{formatPrice(p.priceFrom, p.currency || currency, locale) ?? "$XXX"}</td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/**
 * Plain-text formatter for long texts written in the dashboard:
 * blank line = new paragraph, "## " = heading, lines starting with "- " = list.
 */
/** **bold** inside a line. */
function inline(text: string) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p));
}

export function RichText({ text, className = "prose" }: { text: string; className?: string }) {
  if (!text) return null;
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        const lines = b.split("\n").filter((l) => l.trim() !== "");
        if (!lines.length) return null;
        const out: React.ReactNode[] = [];
        let list: string[] = [];
        let para: string[] = [];
        const flushList = () => {
          if (list.length) out.push(<ul key={`u${out.length}`}>{list.map((x, j) => <li key={j}>{inline(x)}</li>)}</ul>);
          list = [];
        };
        const flushPara = () => {
          if (para.length) out.push(<p key={`p${out.length}`}>{para.map((x, j) => <span key={j}>{j > 0 && <br />}{inline(x)}</span>)}</p>);
          para = [];
        };
        for (const l of lines) {
          const line = l.trim();
          if (line.startsWith("### ")) { flushList(); flushPara(); out.push(<h3 key={`h${out.length}`}>{line.slice(4)}</h3>); }
          else if (line.startsWith("## ")) { flushList(); flushPara(); out.push(<h2 key={`h${out.length}`}>{line.slice(3)}</h2>); }
          else if (/^[-•*] /.test(line)) { flushPara(); list.push(line.slice(2)); }
          else { flushList(); para.push(line); }
        }
        flushList();
        flushPara();
        return <div key={i} className="prose-block">{out}</div>;
      })}
    </div>
  );
}

export function CtaBand({ locale, t }: { locale: string; t: T }) {
  return (
    <section className="container section-tight">
      <div className="cta reveal">
        <div>
          <span className="eyebrow" style={{ color: "#f0c9a8" }}>{t("cta.eyebrow")}</span>
          <h2>{t("cta.title")}</h2>
          <p>{t("cta.text")}</p>
        </div>
        <div className="cta-actions">
          <Link href={`/${locale}/packages`} className="btn btn-primary"><span>{t("hero.cta1")}</span><Icon name="arrow" className="arrow" /></Link>
          <Link href={`/${locale}/contact`} className="btn btn-outline">{t("cta.contact")}</Link>
        </div>
      </div>
    </section>
  );
}

export function Footer({ site, locale, t }: { site: SiteData; locale: string; t: T }) {
  const { settings } = site;
  const brandName = settings.brandName || t("brand");
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : "";
  const igHandle = settings.instagram ? "@" + settings.instagram.replace(/\/+$/, "").split("/").pop() : "";
  const samePhone = !!settings.phone && settings.phone.replace(/\D/g, "") === (settings.whatsapp || "").replace(/\D/g, "");
  const contacts = [
    { key: "foot.phone", icon: "phone", value: samePhone ? "" : settings.phone, href: settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : undefined, hide: samePhone },
    { key: "foot.wa", icon: "wa", value: settings.whatsapp, href: wa || undefined },
    { key: "foot.email", icon: "mail", value: settings.email, href: settings.email ? `mailto:${settings.email}` : undefined },
    { key: "foot.ig", icon: "ig", value: igHandle, href: settings.instagram || undefined, hide: !settings.instagram },
    { key: "foot.addr", icon: "pin", value: settings.address, hide: !settings.address },
  ].filter((c) => !c.hide);
  const socials = [
    { icon: "ig", url: settings.instagram, label: "Instagram" },
    { icon: "wa", url: wa, label: "WhatsApp" },
    { icon: "mail", url: settings.email ? `mailto:${settings.email}` : "", label: "Email" },
    { icon: "fb", url: settings.facebook, label: "Facebook" },
    { icon: "tt", url: settings.tiktok, label: "TikTok" },
  ].filter((s) => s.url);
  const L = (path: string) => `/${locale}${path}`;
  return (
    <footer id="contact">
      <div className="container">
        <div className="foot-grid foot-grid-5">
          <div>
            <Link href={L("")} className="logo" aria-label={brandName}>
              <Logo brandName={brandName} showSub={settings.logoShowSub !== "0"} size={56} />
            </Link>
            <p style={{ fontSize: ".9rem", maxWidth: "34ch" }}>{t("foot.about")}</p>
            {socials.length > 0 && (
              <div className="socials">
                {socials.map((s) => (
                  <a key={s.icon} href={s.url} aria-label={s.label} {...(s.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Icon name={s.icon} /></a>
                ))}
              </div>
            )}
          </div>
          <div>
            <h4>{t("foot.explore")}</h4>
            <ul>
              <li><Link href={L("/packages")}>{t("nav.packages")}</Link></li>
              <li><Link href={L("/experiences")}>{t("nav.experiences")}</Link></li>
              <li><Link href={L("/gallery")}>{t("nav.gallery")}</Link></li>
              <li><Link href={L("/blog")}>{t("nav.blog")}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{t("pg.about.title")}</h4>
            <ul>
              <li><Link href={L("/about")}>{t("nav.about")}</Link></li>
              <li><Link href={L("/faq")}>{t("nav.faq")}</Link></li>
              <li><Link href={L("/contact")}>{t("nav.contact")}</Link></li>
              {site.pages.filter((p) => p.inFooter).map((p) => (
                <li key={p.id}><Link href={L(`/policies/${p.slug}`)}>{pick(p.i18n, locale, "title")}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{t("nav.contact")}</h4>
            <ul>
              {contacts.map((c) => (
                <li key={c.key} className="foot-contact">
                  <Icon name={c.icon} />
                  {c.value ? (c.href ? <a className="contact-link" href={c.href} dir="ltr" {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{c.value}</a> : <span>{c.value}</span>) : <span className="ph">{t(c.key)}</span>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{t("foot.lang")}</h4>
            <div className="foot-lang">
              {LOCALES.map((l) => <LangLink key={l.code} code={l.code} current={locale}>{l.label}</LangLink>)}
            </div>
          </div>
        </div>
        <FootTrust settings={settings} t={t} />
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} {brandName}. {t("foot.rights")}</span>
          {/* Developer credit hidden for now — remove the comment marks to show it again:
          <span className="foot-credit">Developed By <a href="https://sewelamx.com" target="_blank" rel="noopener">SEWELAMX</a></span>
          */}
        </div>
      </div>
    </footer>
  );
}

/** Booking-platform profiles + licensed-partner line, shown only when filled in Settings. */
function FootTrust({ settings, t }: { settings: Record<string, string>; t: T }) {
  const links = platformLinks(settings);
  const partner = trustItems(settings).find((i) => i.key === "trust.partner");
  if (!links.length && !partner) return null;
  return (
    <div className="foot-trust">
      {links.length > 0 && (
        <div className="platforms">
          <span>{t("find.title")}</span>
          {links.map((l) => <a key={l.key} href={l.url} target="_blank" rel="noopener noreferrer" className="platform-chip"><Icon name="star" />{l.name}</a>)}
        </div>
      )}
      {partner && <p className="foot-legal">{t("trust.partner")}: {partner.value}</p>}
    </div>
  );
}

/** "Licences & insurance" block for the About page. */
export function TrustSection({ settings, t }: { settings: Record<string, string>; t: T }) {
  const items = trustItems(settings);
  const links = platformLinks(settings);
  if (!items.length && !links.length) return null;
  return (
    <section className="section trust-section">
      <div className="container">
        <div className="reveal" style={{ textAlign: "center", maxWidth: 720, marginInline: "auto" }}>
          <h2>{t("trust.title")}</h2>
        </div>
        {items.length > 0 && (
          <div className="trust-grid reveal d1">
            {items.map((i) => (
              <div key={i.key} className="trust-item">
                <Icon name={i.icon} />
                <div><b>{t(i.key)}</b><span dir="auto">{i.value}</span></div>
              </div>
            ))}
          </div>
        )}
        {links.length > 0 && (
          <div className="platforms center reveal d2">
            <span>{t("find.title")}</span>
            {links.map((l) => <a key={l.key} href={l.url} target="_blank" rel="noopener noreferrer" className="platform-chip"><Icon name="star" />{l.name}</a>)}
          </div>
        )}
      </div>
    </section>
  );
}

export function WhyGrid({ t }: { t: T }) {
  return (
    <div className="why-grid">
      {(["star", "heart", "tag", "compass"] as const).map((icon, i) => (
        <div key={icon} className={`why reveal${i ? ` d${i}` : ""}`}>
          <span className="ic"><Icon name={icon} /></span>
          <h3>{t(`why.${i + 1}.t`)}</h3>
          <p>{t(`why.${i + 1}.d`)}</p>
        </div>
      ))}
    </div>
  );
}
