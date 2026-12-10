import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, isLocale, localeInfo, pick } from "@/lib/i18n";
import { getSite, makeT, siteUrl } from "@/lib/data";
import { IconSprite, Icon } from "@/components/site/Icons";
import { Header, PageEffects, BookingModal } from "@/components/site/SiteClient";
import { Footer } from "@/components/site/parts";
import "../site.css";

// Rendered per request (data itself is cached, see lib/data.ts), so the
// build never needs a database connection.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const site = await getSite();
  const t = makeT(site.content, locale);
  const brand = site.settings.brandName || "Oser Tours";
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${brand} — ${t("hero.eyebrow")}`, template: `%s · ${brand}` },
    description: t("hero.text"),
    openGraph: { siteName: brand, images: site.settings.heroImage ? [site.settings.heroImage] : [] },
  };
}

const LABEL_KEYS = [
  "nav.home", "nav.packages", "nav.experiences", "nav.about", "nav.blog", "nav.contact", "bookNow",
  "m.title", "m.text", "m.pkg", "m.name", "m.date", "m.guests", "m.email", "m.message", "m.send", "m.agree", "m.agreeLink",
  "toast.sent", "form.error.invalid", "form.error.rate", "form.error.server",
];

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { dir } = localeInfo(locale);
  const site = await getSite();
  const t = makeT(site.content, locale);
  const labels = Object.fromEntries(LABEL_KEYS.map((k) => [k, t(k)]));
  const bookingOptions = [
    ...site.packages.map((p) => ({ value: p.slug, label: pick(p.i18n, locale, "name") })),
    ...site.experiences.map((e) => ({ value: e.slug, label: pick(e.i18n, locale, "title") })),
    { value: "enquiry", label: t("opt.enquiry") },
  ];

  return (
    <html lang={locale} dir={dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&family=Noto+Kufi+Arabic:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@500;600&display=swap" />
        {LOCALES.map((l) => <link key={l.code} rel="alternate" hrefLang={l.code} href={`/${l.code}`} />)}
      </head>
      <body>
        <IconSprite />
        <Header locale={locale} brand={{ name: site.settings.brandName || "Oser Tours", showSub: site.settings.logoShowSub !== "0" }} labels={labels} />
        {children}
        <Footer site={site} locale={locale} t={t} />
        {site.settings.whatsapp && (
          <a className="wa-float" href={`https://wa.me/${site.settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <Icon name="wa" />
          </a>
        )}
        <BookingModal locale={locale} options={bookingOptions} labels={labels} />
        <PageEffects />
      </body>
    </html>
  );
}
