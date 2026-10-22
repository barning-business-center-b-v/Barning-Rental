import type { MetadataRoute } from "next";
import { company } from "@/lib/company";
import { pages } from "@/lib/seo";
import { client } from "@/sanity/lib/client";
import { SITEMAP_PRODUCTS_QUERY } from "@/sanity/lib/queries";

// Pick up new products in Sanity without a redeploy
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await client.fetch<{ slug: string; _updatedAt: string }[]>(
    SITEMAP_PRODUCTS_QUERY,
  );

  // Every hard-coded page with a canonical path is indexable
  const staticPages = Object.values(pages).flatMap((page) =>
    "path" in page ? [page.path] : [],
  );

  return [
    ...staticPages.map((path) => ({ url: new URL(path, company.url).href })),
    ...products.map((p) => ({
      url: new URL(`/huren/${p.slug}`, company.url).href,
      lastModified: p._updatedAt,
    })),
  ];
}
