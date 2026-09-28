import React from "react";
import NavBar from "../components/navbar/navbar";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { urlFor } from "@/sanity/lib/image";
import { client } from "@/sanity/lib/client";
import AddToCartButton from "../components/products/add-to-cart-button";
import GoToProductPageButton from "../components/products/go-to-product-page-button";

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
      <main>
        <h1>huren</h1>
        <div>
          {products.map((p) => (
            <Card>
              <Link href="">
                <div>
                  {p.image && (
                    <Image
                      src={""}
                      alt={p.name}
                      fill={true}
                      className="object-cover"
                    />
                  )}
                </div>
              </Link>
              <CardContent>
                {p.category && (
                  <Badge variant="secondary">{p.category.title}</Badge>
                )}
                <Link href={""}>
                  <h3>{p.name}</h3>
                </Link>
                <p></p>
              </CardContent>
              <CardFooter>
                <GoToProductPageButton slug={p.slug} />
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
