"use client";

import { useInquiry } from "@/lib/inquiry-context";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";

type Product = {
  slug: string;
  name: string;
  image?: any;
  category: {
    title: string;
    slug: string;
  };
};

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
    <div className="grow">
      <ul className="space-y-3">
        {selected.map((product) => (
          <li key={product.slug} className="rounded border p-3">
            <div className="flex items-center justify-between">
              <div className="flex">
                <div className="w-16 h-16 bg-navy rounded-sm object-cover border"></div>
                <div className="px-4">
                  <Badge
                    variant="secondary"
                    className="bg-sky-100 text-sky-500"
                  >
                    {product.category.title}
                  </Badge>
                  <p className="font-semibold ">{product.name}</p>
                </div>
              </div>
              <button
                onClick={() => remove(product.slug)}
                aria-label={`${product.name} verwijderen`}
                className="text-text-soft hover:text-foreground"
              >
                <span>verwijderen</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
