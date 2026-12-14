import type { MetadataRoute } from "next";
import { getSite } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const site = await getSite().catch(() => null);
  const name = site?.settings.brandName || "Oser Tours";
  return {
    name,
    short_name: name,
    description: "Egypt tours, Nile cruises, felucca rides and hot air balloon flights from Luxor.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5EFE4",
    theme_color: "#12343B",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
