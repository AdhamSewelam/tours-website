import type { MetadataRoute } from "next";
import { getSite, siteUrl } from "@/lib/data";
import { LOCALES } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** Every page in every language, each linked to its translations (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const site = await getSite();
  if (site.settings.seoNoindex === "1") return [];
  const now = new Date();
  const entries: { path: string; modified?: Date; priority: number; freq: "weekly" | "monthly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/packages", priority: 0.9, freq: "weekly" },
    { path: "/experiences", priority: 0.9, freq: "weekly" },
    { path: "/about", priority: 0.6, freq: "monthly" },
    { path: "/contact", priority: 0.6, freq: "monthly" },
    { path: "/gallery", priority: 0.5, freq: "monthly" },
    { path: "/faq", priority: 0.6, freq: "monthly" },
    { path: "/blog", priority: 0.7, freq: "weekly" },
    ...site.packages.map((p) => ({ path: `/packages/${p.slug}`, priority: 0.9, freq: "weekly" as const })),
    ...site.experiences.map((e) => ({ path: `/experiences/${e.slug}`, priority: 0.8, freq: "weekly" as const })),
    ...site.posts.map((p) => ({ path: `/blog/${p.slug}`, modified: p.publishedAt ? new Date(p.publishedAt) : undefined, priority: 0.7, freq: "monthly" as const })),
    ...site.pages.map((p) => ({ path: `/policies/${p.slug}`, modified: new Date(p.updatedAt), priority: 0.3, freq: "monthly" as const })),
  ];
  return entries.flatMap((e) =>
    LOCALES.map((l) => ({
      url: `${base}/${l.code}${e.path}`,
      lastModified: e.modified ?? now,
      changeFrequency: e.freq,
      priority: e.priority,
      alternates: { languages: { ...Object.fromEntries(LOCALES.map((x) => [x.code, `${base}/${x.code}${e.path}`])), "x-default": `${base}/en${e.path}` } },
    })),
  );
}
