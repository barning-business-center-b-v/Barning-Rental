"use client";

import { useInquiry } from "@/lib/inquiry-context";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";
import type { ProductListItem } from "@/sanity/lib/queries";

export default function InquiryList({
  products,
}: {
  products: ProductListItem[];
}) {
  const { items, loaded, remove, setQuantity } = useInquiry();

  // Wait until localStorage is read, to avoid flashing "empty"
  if (!loaded) return null;

  // Keep only the products whose slug is in the list, with their quantity
  const selected = products.flatMap((p) => {
    const item = items.find((i) => i.slug == p.slug);
    return item ? [{ ...p, quantity: item.quantity }] : [];
  });

  if (selected.length === 0) {
    return <p className="grow">Uw aanvraag is nog leeg.</p>;
  }

  return (
    <div className="grow">
      <ul className="space-y-3">
        {selected.map((product) => (
          <li key={product.slug} className="rounded border p-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex">
                <div className="relative w-16 h-16 shrink-0 overflow-hidden bg-navy rounded-sm border">
                  {product.image && (
                    <Image
                      src={urlFor(product.image).width(128).height(128).url()}
                      // The product name is right next to it
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="px-4">
                  <Badge
                    variant="secondary"
                    className="bg-sky-100 text-sky-800"
                  >
                    {product.category.title}
                  </Badge>
                  <p className="font-semibold ">{product.name}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setQuantity(product.slug, product.quantity - 1)
                    }
                    aria-label={`Minder ${product.name}`}
                    className="h-8 w-8 rounded border hover:bg-muted"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-semibold">
                    {product.quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity(product.slug, product.quantity + 1)
                    }
                    aria-label={`Meer ${product.name}`}
                    className="h-8 w-8 rounded border hover:bg-muted"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => remove(product.slug)}
                  aria-label={`${product.name} verwijderen`}
                  className="text-text-soft hover:text-foreground"
                >
                  <span>verwijderen</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
