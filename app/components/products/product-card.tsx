import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { urlFor } from "@/sanity/lib/image";

import AddToCartButton from "./product/add-to-cart-button";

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

function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export default function ProductCard({ p }: { p: Product }) {
  return (
    <>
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
        <CardContent className="flex flex-1 flex-col items-start gap-2">
          {p.category && (
            <Badge variant="secondary" className="bg-sky-50">
              {p.category.title}
            </Badge>
          )}
          <Link href={`/huren/${p.slug}`}>
            <h3 className="font-semibold hover:underline">{p.name}</h3>
          </Link>
          <div className="flex mt-auto items-end">
            <section className=" mt-auto text-lg font-bold">
              {formatPrice(p.price)}
            </section>
            <section className="mb-1 indent-1">/1 dag</section>
            <section className="mb-1 indent-1 text-text-soft">exl. BTW</section>
          </div>
        </CardContent>
        <CardFooter>
          <AddToCartButton slug={p.slug} compact />
        </CardFooter>
      </Card>
    </>
  );
}
