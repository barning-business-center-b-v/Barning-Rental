import React from "react";
import NavBar from "../components/navbar/navbar";
import Link from "next/link";
import { client } from "@/sanity/lib/client";

type ProductListItem = {
  name: string;
  slug: string;
};

export default async function Producten() {
  const products = await client.fetch<ProductListItem[]>(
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
