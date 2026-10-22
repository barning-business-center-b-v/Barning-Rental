import type { Metadata } from "next";
import Hero from "@/app/components/products/hero";
import ProductCatalog from "../../components/products/product-catalog";
import { client } from "@/sanity/lib/client";
import { PRODUCTS_QUERY, type ProductListItem } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: "Portofoons huren",
  description:
    "Bekijk ons verhuuraanbod van portofoons en accessoires. Stel je selectie samen en vraag een offerte aan.",
  alternates: { canonical: "/huren" },
};

// Re-fetch products from Sanity at most once per minute, so Studio edits show up without a redeploy.
export const revalidate = 60;

export default async function Producten() {
  const products = await client.fetch<ProductListItem[]>(PRODUCTS_QUERY);
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Hero />
        <ProductCatalog products={products} />
      </main>
    </>
  );
}
