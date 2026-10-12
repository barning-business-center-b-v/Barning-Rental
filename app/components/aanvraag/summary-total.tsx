"use client";

import { useInquiry } from "@/lib/inquiry-context";

type ProductPrice = {
  slug: string;
  price?: number;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export default function SummaryTotal({
  products,
}: {
  products: ProductPrice[];
}) {
  const { items, loaded } = useInquiry();

  // Wait until localStorage is read, to avoid flashing a wrong total
  if (!loaded || items.length === 0) return <span>-</span>;

  const total = items.reduce((sum, item) => {
    const product = products.find((p) => p.slug == item.slug);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  return <span>{formatPrice(total)}</span>;
}
