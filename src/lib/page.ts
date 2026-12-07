import "server-only";
import { notFound } from "next/navigation";
import { getSite, makeT } from "./data";
import { isLocale } from "./i18n";

/** Common loader for public pages: validates the language and returns data + translator. */
export async function loadPage(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const site = await getSite();
  const t = makeT(site.content, locale);
  return { locale, site, t, currency: site.settings.currency || "USD" };
}
