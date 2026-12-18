import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, localeInfo, pick } from "@/lib/i18n";
import Script from "next/script";
import { brandOf, organizationLd } from "@/lib/seo";
import { JsonLd } from "@/components/site/JsonLd";
import { getSite, makeT, siteUrl } from "@/lib/data";
import { IconSprite, Icon } from "@/components/site/Icons";
import { Header, PageEffects, BookingModal } from "@/components/site/SiteClient";
import { Footer } from "@/components/site/parts";
import "../site.css";

// Rendered per request (data itself is cached, see lib/data.ts), so the
// build never needs a database connection.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await params;
  const site = await getSite();
  const brand = brandOf(site);
  const g = verificationCode(site.settings.googleVerification);
  const b = verificationCode(site.settings.bingVerification);
  return {
    metadataBase: new URL(siteUrl()),
    applicationName: brand,
    title: { default: brand, template: `%s · ${brand}` },
    formatDetection: { telephone: false, email: false, address: false },
    verification: { ...(g ? { google: g } : {}), ...(b ? { other: { "msvalidate.01": b } } : {}) },
    ...(site.settings.seoNoindex === "1" ? { robots: { index: false, follow: false } } : {}),
  };
}

/** Accepts the code or the whole <meta …content="…"> tag pasted from Google/Bing. */
function verificationCode(v?: string) {
  if (!v) return "";
  const m = v.match(/content=["']([^"']+)["']/);
  return (m ? m[1] : v).trim();
}

const LABEL_KEYS = [
  "nav.home", "nav.packages", "nav.experiences", "nav.about", "nav.blog", "nav.contact", "bookNow",
  "m.title", "m.text", "m.pkg", "m.name", "m.date", "m.guests", "m.email", "m.message", "m.send", "m.agree", "m.agreeLink",
  "toast.sent", "form.error.invalid", "form.error.rate", "form.error.server", "form.error.phone", "form.error.date", "m.emailAddr", "m.phone", "m.country", "pay.deposit", "pay.depositNote", "pay.later",
];

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { dir } = localeInfo(locale);
  const site = await getSite();
  const t = makeT(site.content, locale);
  const labels = Object.fromEntries(LABEL_KEYS.map((k) => [k, t(k)]));
  const gaId = /^G-[A-Z0-9]{4,20}$/i.test(site.settings.gaId ?? "") ? site.settings.gaId : "";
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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&family=Noto+Kufi+Arabic:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@500;600&family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@500;600&display=swap" />
      </head>
      <body>
        <JsonLd data={organizationLd(site, locale)} />
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}</Script>
          </>
        )}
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
