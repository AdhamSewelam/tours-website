import type { Metadata } from "next";
import { LOCALES, DEFAULT_LOCALE } from "./i18n";
import { siteUrl, type SiteData } from "./data";

/** Static pages whose Google title/description can be edited in Dashboard → SEO. */
export const SEO_PAGES = [
  { key: "home", path: "", label: "Home page" },
  { key: "packages", path: "/packages", label: "Packages page" },
  { key: "experiences", path: "/experiences", label: "Experiences page" },
  { key: "about", path: "/about", label: "About page" },
  { key: "contact", path: "/contact", label: "Contact page" },
  { key: "gallery", path: "/gallery", label: "Gallery page" },
  { key: "faq", path: "/faq", label: "FAQ page" },
  { key: "blog", path: "/blog", label: "Travel guides page" },
] as const;
export type SeoPageKey = (typeof SEO_PAGES)[number]["key"];

const OG_LOCALE: Record<string, string> = { en: "en_US", ar: "ar_EG", de: "de_DE", fr: "fr_FR", es: "es_ES", it: "it_IT", pt: "pt_BR", ru: "ru_RU", tr: "tr_TR", zh: "zh_CN", ja: "ja_JP" };

/** A text from the content table in this language only (no English fallback). */
export function own(site: SiteData, locale: string, key: string) {
  const v = site.content[locale]?.[key];
  return v && v.trim() ? v.trim() : "";
}

/** Plain text for meta descriptions: no markdown, one line, max ~158 characters. */
export function plain(text: string | null | undefined, max = 158) {
  const s = (text ?? "")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[#*_>`]+/g, " ")
    .replace(/^\s*-\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[,.;:\s]+$/, "") + "…";
}

export function absUrl(u: string | null | undefined) {
  if (!u) return "";
  if (/^https?:\/\//.test(u)) return u;
  return `${siteUrl()}${u.startsWith("/") ? "" : "/"}${u}`;
}

export function brandOf(site: SiteData) {
  return site.settings.brandName || "Oser Tours";
}

type SeoInput = {
  site: SiteData;
  locale: string;
  /** Path after the language, e.g. "/packages/basic" ("" for home). */
  path: string;
  title: string;
  description?: string | null;
  image?: string | null;
  /** Title already contains the brand: don't add " · Oser Tours". */
  absoluteTitle?: boolean;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  noindex?: boolean;
};

/** Full metadata for a page: title, description, canonical, languages, social cards, robots. */
export function seoMeta(i: SeoInput): Metadata {
  const brand = brandOf(i.site);
  const url = `/${i.locale}${i.path}`;
  const description = plain(i.description);
  const image = absUrl(i.image || i.site.settings.seoImage || "/og-default.jpg");
  const title = i.absoluteTitle ? i.title : `${i.title} · ${brand}`;
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l.code, `/${l.code}${i.path}`]));
  languages["x-default"] = `/${DEFAULT_LOCALE}${i.path}`;
  const hidden = i.noindex || i.site.settings.seoNoindex === "1";
  return {
    title: { absolute: title },
    description: description || undefined,
    alternates: { canonical: url, languages },
    openGraph: {
      type: i.type ?? "website",
      url,
      siteName: brand,
      title,
      description: description || undefined,
      locale: OG_LOCALE[i.locale] ?? i.locale,
      alternateLocale: LOCALES.filter((l) => l.code !== i.locale).map((l) => OG_LOCALE[l.code]),
      images: [{ url: image, width: 1200, height: 630, alt: i.title }],
      ...(i.type === "article" ? { publishedTime: i.publishedTime ?? undefined, modifiedTime: i.modifiedTime ?? undefined } : {}),
    },
    twitter: { card: "summary_large_image", title, description: description || undefined, images: [image] },
    robots: hidden ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  };
}

/** Metadata for one of the static pages, using the texts from Dashboard → SEO when filled in. */
export function staticPageMeta(site: SiteData, locale: string, key: SeoPageKey, fallback: { title: string; description?: string; image?: string | null }) {
  const page = SEO_PAGES.find((p) => p.key === key)!;
  const customTitle = own(site, locale, `seo.${key}.title`);
  const customDesc = own(site, locale, `seo.${key}.desc`);
  return seoMeta({
    site,
    locale,
    path: page.path,
    title: customTitle || fallback.title,
    absoluteTitle: !!customTitle || key === "home",
    description: customDesc || fallback.description,
    image: fallback.image,
  });
}

/** Title/description for a package, experience, guide or policy: its own SEO fields first. */
export function entitySeo(i18n: Record<string, Record<string, string | undefined> | undefined> | null | undefined, locale: string, title: string, description: string) {
  const cur = i18n?.[locale] ?? {};
  return {
    title: cur.seoTitle?.trim() || title,
    absoluteTitle: !!cur.seoTitle?.trim(),
    description: cur.seoDescription?.trim() || description,
  };
}

/* ---------------- Structured data (JSON-LD) ---------------- */

export function organizationLd(site: SiteData, locale: string) {
  const s = site.settings;
  const base = siteUrl();
  const sameAs = [s.instagram, s.facebook, s.tiktok, s.tripadvisor, s.viator, s.getyourguide, s.civitatis, s.tourradar].filter((u) => /^https?:\/\//.test(u ?? ""));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": `${base}/#organization`,
        name: brandOf(site),
        url: `${base}/${locale}`,
        logo: `${base}/logo.png`,
        image: absUrl(s.seoImage || "/og-default.jpg"),
        description: plain(own(site, locale, "seo.home.desc") || site.content[locale]?.["hero.text"] || site.content.en?.["hero.text"]),
        ...(s.email ? { email: s.email } : {}),
        ...(s.phone || s.whatsapp ? { telephone: s.phone || s.whatsapp } : {}),
        ...(s.address ? { address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "EG" } } : { address: { "@type": "PostalAddress", addressLocality: "Luxor", addressCountry: "EG" } }),
        areaServed: { "@type": "Country", name: "Egypt" },
        priceRange: "$$",
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: base,
        name: brandOf(site),
        inLanguage: LOCALES.map((l) => l.code),
        publisher: { "@id": `${base}/#organization` },
      },
    ],
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${base}${it.path}` })),
  };
}

export function tripLd(o: { name: string; description: string; url: string; image?: string | null; images?: string[]; price?: string | number | null; currency: string; itinerary?: { title: string }[]; duration?: string }) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": ["TouristTrip", "Product"],
    name: o.name,
    description: plain(o.description, 500),
    url: `${base}${o.url}`,
    image: [o.image, ...(o.images ?? [])].filter(Boolean).map((u) => absUrl(u)),
    touristType: "Leisure",
    provider: { "@id": `${base}/#organization` },
    brand: { "@id": `${base}/#organization` },
    ...(o.itinerary?.length
      ? { itinerary: { "@type": "ItemList", itemListElement: o.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.title })) } }
      : {}),
    ...(o.price && Number(o.price) > 0
      ? {
          offers: {
            "@type": "Offer",
            price: Number(o.price).toFixed(2),
            priceCurrency: o.currency,
            availability: "https://schema.org/InStock",
            url: `${base}${o.url}`,
            seller: { "@id": `${base}/#organization` },
          },
        }
      : {}),
  };
}

export function articleLd(o: { title: string; description: string; url: string; image?: string | null; published?: string | null; modified?: string | null; locale: string }) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: o.title.slice(0, 110),
    description: plain(o.description, 300),
    url: `${base}${o.url}`,
    mainEntityOfPage: `${base}${o.url}`,
    inLanguage: o.locale,
    ...(o.image ? { image: [absUrl(o.image)] } : {}),
    ...(o.published ? { datePublished: o.published } : {}),
    ...(o.modified || o.published ? { dateModified: o.modified || o.published } : {}),
    author: { "@id": `${base}/#organization` },
    publisher: { "@id": `${base}/#organization` },
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a, 1000) } })),
  };
}
