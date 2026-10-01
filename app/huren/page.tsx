import React from "react";
import NavBar from "../components/navbar/navbar";
import Hero from "@/app/components/products/hero";
import FilterComponent from "../components/products/product-filters";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { urlFor } from "@/sanity/lib/image";
import { client } from "@/sanity/lib/client";
import GoToProductPageButton from "../components/products/go-to-product-page-button";
import AddToCartButton from "../components/products/add-to-cart-button";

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
          {products.map((p) => (
            <Card key={p.slug} className="overflow-hidden pt-0 hover:outline">
              <Link href={`/huren/${p.slug}`}>
                <div className="relative aspect-square bg-muted">
                  {p.image && (
                    <Image
                      src={urlFor(p.image).width(400).height(400).url()}
                      alt={p.name}
                      fill={true}
                      className="object-cover"
                    />
                  )}
                </div>
              </Link>
              <CardContent className="space-y-2">
                {p.category && (
                  <Badge variant="secondary" className="bg-sky-50">
                    {p.category.title}
                  </Badge>
                )}
                <Link href={`/huren/${p.slug}`}>
                  <h3 className="font-semibold hover:underline">{p.name}</h3>
                </Link>
                <p className="text-lg font-bold">{formatPrice(p.price)}</p>
              </CardContent>
              <CardFooter>
                <AddToCartButton slug={p.slug} />
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>
    </>
  );
}

export async function backup() {
  const products = await client.fetch<Product[]>(
    `*[_type == "product"]{ name, "slug": slug.current }`,
  );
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
