import { client } from "@/sanity/lib/client";
import { SanityImageSource } from "@sanity/image-url";
import { PortableText, PortableTextBlock } from "next-sanity";
import { notFound } from "next/navigation";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";

import AddToCartButton from "@/app/components/products/product/add-to-cart-button";
import ProductSpecifications from "@/app/components/products/product/spedifications";

type Product = {
  name: string;
  category: string;
  images?: (SanityImageSource & { alt?: string })[];
  body?: PortableTextBlock[];
  price: number;
};

type Props = {
  params: Promise<{ product: string }>;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}
const query = `*[_type == "product" && slug.current == $slug][0]{
    name,
    "category": category->title,
    images,
    price,
    body}`;

export default async function ProductPage({ params }: Props) {
  const { product: productSlug } = await params;

  const product = await client.fetch<Product | null>(query, {
    slug: productSlug,
  });

  if (!product) notFound();
  const mainImage = product.images?.[0];

  return (
    <main className="mx-auto max-w-7xl px-6 lg:px-8">
      <div className="pt-16">
        <p className="text-purple font-semibold">{product.category}</p>
        <h1 className="py-2 text-3xl sm:text-h2">{product.name}</h1>
      </div>
      <div className=" grid gap-8 py-6 md:grid-cols-2 md:gap-16 md:py-8">
        <div>
          {mainImage && (
            <Image
              className="mx-auto overflow-hidden rounded-2xl border md:mx-0"
              src={urlFor(mainImage).url()}
              alt={mainImage.alt ?? product.name}
              width={476}
              height={476}
            />
          )}
        </div>
        <div className="">
          <h3 className="text-h3">{formatPrice(product.price)}</h3>
          <div className="py-6 text-sm">
            <PortableText value={product.body} />
          </div>
          <AddToCartButton slug={productSlug} />
        </div>
      </div>
      <div className="my-16">
        <ProductSpecifications />
      </div>
    </main>
  );
}
