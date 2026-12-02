import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { urlFor } from "@/sanity/lib/image";
import type { ProductListItem } from "@/sanity/lib/queries";

import AddToCartButton from "./add-to-cart-button";
import ProductPrice from "./product-price";

export default function ProductCard({ p }: { p: ProductListItem }) {
  return (
    <Card className="overflow-hidden pt-0 hover:outline">
      {/* Same target as the title link below, so hidden from keyboard and screen readers */}
      <Link href={`/huren/${p.slug}`} tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-square bg-muted">
          {p.image && (
            <Image
              src={urlFor(p.image).width(400).height(400).url()}
              alt=""
              fill
              sizes="(min-width: 1024px) 400px, (min-width: 768px) 33vw, 50vw"
              className="object-cover"
            />
          )}
        </div>
      </Link>
      <CardContent className="flex flex-1 flex-col items-start gap-2">
        {p.category && (
          <Badge variant="secondary" className="bg-sky-50">
            {p.category.title}
          </Badge>
        )}
        <Link href={`/huren/${p.slug}`}>
          <h3 className="font-semibold hover:underline">{p.name}</h3>
        </Link>
        {p.price != null && (
          <ProductPrice price={p.price} unit={"dag"} className="mt-auto" />
        )}
      </CardContent>
      <CardFooter>
        <AddToCartButton slug={p.slug} compact />
      </CardFooter>
    </Card>
  );
}
