import type { MetadataRoute } from "next";
import { getSite, siteUrl } from "@/lib/data";
import { LOCALES } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const site = await getSite();
  const paths = [
    "", "/packages", "/experiences", "/about", "/contact", "/gallery", "/faq", "/blog",
    ...site.packages.map((p) => `/packages/${p.slug}`),
    ...site.experiences.map((e) => `/experiences/${e.slug}`),
    ...site.posts.map((p) => `/blog/${p.slug}`),
    ...site.pages.map((p) => `/policies/${p.slug}`),
  ];
  return paths.map((path) => ({
    url: `${base}/en${path}`,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l.code, `${base}/${l.code}${path}`])) },
  }));
}
