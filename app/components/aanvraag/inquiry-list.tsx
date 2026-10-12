"use client";

import { X } from "lucide-react";
import { useInquiry } from "@/lib/inquiry-context";

type Product = { slug: string; name: string; image?: string };

export default function InquiryList({ products }: { products: Product[] }) {
  const { items, loaded, remove } = useInquiry();

  // Wait until localStorage is read, to avoid flashing "empty"
  if (!loaded) return null;

  // Keep only the products whose slug is in the list
  const selected = products.filter((p) => items.includes(p.slug));

  if (selected.length === 0) {
    return <p>Uw aanvraag is nog leeg.</p>;
  }

  return (
    <ul className="space-y-3">
      {selected.map((product) => (
        <li
          key={product.slug}
          className="flex items-center justify-between rounded border p-3"
        >
          <span className="font-medium">{product.name}</span>
          <button
            onClick={() => remove(product.slug)}
            aria-label={`${product.name} verwijderen`}
            className="text-gray-500 hover:text-red-600"
          >
            <X className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
