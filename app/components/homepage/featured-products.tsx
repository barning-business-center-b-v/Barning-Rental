import ProductCard from "../products/product-card";
import { client } from "@/sanity/lib/client";
import Link from "next/link";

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

const query = `*[_type == "product" && featured == true] | order(category->order asc, name asc){
  name,
  "slug": slug.current,
  price,
  "image": images[0],
  "category": category->{ title, "slug": slug.current }
}`;

export default async function FeaturedProducts() {
  const products = await client.fetch<Product[]>(query);
  return (
    <>
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
          <div className="flex flex-col">
            <h1 className="text-h2">Ons aanbod</h1>
            <p>
              Complete sets, direct inzetbaar. Bekijk per product de
              specificaties of ga naar het volledige assortiment
            </p>
          </div>
          <Link
            className="text-purple-deep font-semibold shrink-0 sm:mt-12"
            href="/huren"
          >
            Volledig assortiment →
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.slug} p={product} />
        ))}
      </div>
    </>
  );
}
