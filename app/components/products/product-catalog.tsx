"use client";
import { useState } from "react";
import FilterComponent from "./product-filters";
import ProductCard from "./product-card";
import type { ProductListItem } from "@/sanity/lib/queries";

export default function ProductCatalog({
  products,
}: {
  products: ProductListItem[];
}) {
  const [active, setActive] = useState<string>("all");

  // Build the filter list from the products, with the number of products in each
  const categories = products
    .map((p) => p.category)
    .filter((c, i, all) => all.findIndex((x) => x.slug === c.slug) === i)
    .map((c) => ({
      ...c,
      count: products.filter((p) => p.category.slug === c.slug).length,
    }));

  const visible =
    active === "all"
      ? products
      : products.filter((p) => p.category.slug === active);

  return (
    <>
      <FilterComponent
        categories={categories}
        total={products.length}
        active={active}
        onChange={setActive}
      />
      <h2 className="mt-16 mb-6 text-2xl font-bold">huren</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {visible.map((product) => (
          <ProductCard key={product.slug} p={product} />
        ))}
      </div>
    </>
  );
}
