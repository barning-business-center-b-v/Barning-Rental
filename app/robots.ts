import type { MetadataRoute } from "next";
import { company } from "@/lib/company";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // /mijn-aanvraag stays crawlable so search engines see its noindex tag
      disallow: ["/studio", "/api/"],
    },
    sitemap: new URL("/sitemap.xml", company.url).href,
  };
}
