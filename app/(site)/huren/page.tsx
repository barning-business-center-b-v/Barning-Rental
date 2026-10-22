import type { Metadata } from "next";
import Hero from "@/app/components/products/hero";
import ProductCatalog from "../../components/products/product-catalog";
import { client } from "@/sanity/lib/client";

export const metadata: Metadata = {
  title: "Portofoons huren",
  description:
    "Bekijk ons verhuuraanbod van portofoons en accessoires. Stel je selectie samen en vraag een offerte aan.",
  alternates: { canonical: "/huren" },
};

// Re-fetch products from Sanity at most once per minute, so Studio edits show up without a redeploy.
export const revalidate = 60;

type Product = {
  name: string;
  slug: string;
  price: number;
  image?: any;
  category: {
    title: string;
    slug: string;
  };
};

const query = `*[_type == "product"] | order(category->order asc, name asc){
  name,
  "slug": slug.current,
  price,
  "image": images[0],
  "category": category->{ title, "slug": slug.current }
}`;

export default async function Producten() {
  const products = await client.fetch<Product[]>(query);
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Hero />
        <ProductCatalog products={products} />
      </main>
    </>
  );
}
