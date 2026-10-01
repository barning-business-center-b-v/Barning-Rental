import NavBar from "../components/navbar/navbar";
import Hero from "@/app/components/products/hero";
import FilterComponent from "../components/products/product-filters";
import Link from "next/link";
import { client } from "@/sanity/lib/client";
import ProductCard from "../components/products/product-card";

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

function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export default async function Producten() {
  const products = await client.fetch<Product[]>(query);
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Hero />
        <FilterComponent />
        <h1 className="mb-6 text-2xl font-bold">huren</h1>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.slug} p={product} />
          ))}
        </div>
      </main>
    </>
  );
}

export async function backup() {
  const products = await client.fetch<Product[]>(query);
  return (
    <>
      <NavBar />
      <h2>Huren</h2>
      <ul>
        {products.map((p) => (
          <li key={p.slug}>
            <Link href={`/huren/${p.slug}`}>{p.name}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
