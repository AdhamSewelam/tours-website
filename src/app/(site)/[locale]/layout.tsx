import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, isLocale, localeInfo } from "@/lib/i18n";
import { getSite, makeT } from "@/lib/data";
import "../site.css";

// Rendered per request (data itself is cached, see lib/data.ts), so the
// build never needs a database connection.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const site = await getSite();
  const t = makeT(site.content, locale);
  const brand = site.settings.brandName || "Egypt Tours";
  return {
    title: `${brand} — ${t("hero.eyebrow")}`,
    description: t("hero.text"),
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l.code, `/${l.code}`])) },
    openGraph: { title: brand, description: t("hero.text"), images: site.settings.heroImage ? [site.settings.heroImage] : [] },
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { dir } = localeInfo(locale);
  return (
    <html lang={locale} dir={dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&family=Noto+Kufi+Arabic:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@500;600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
