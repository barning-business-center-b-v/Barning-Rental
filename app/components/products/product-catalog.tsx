"use client";
import { useState } from "react";
import FilterComponent from "./product-filters";
import ProductCard from "./product-card";
import type { Product } from "./types";

export default function ProductCatalog({ products }: { products: Product[] }) {
  const [active, setActive] = useState<string>("all");

  // Build the filter list from the products
  const categories = products
    .map((p) => p.category)
    .filter((c, i, all) => all.findIndex((x) => x.slug === c.slug) === i);

  const visible =
    active === "all"
      ? products
      : products.filter((p) => p.category.slug === active);

  return (
    <>
      <FilterComponent
        categories={categories}
        active={active}
        onChange={setActive}
      />
      <h1 className="mt-16 mb-6 text-2xl font-bold">huren</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {visible.map((product) => (
          <ProductCard key={product.slug} p={product} />
        ))}
      </div>
    </>
  );
}
