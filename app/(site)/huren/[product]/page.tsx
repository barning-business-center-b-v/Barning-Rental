import type { Metadata } from "next";
import { cache } from "react";
import { client } from "@/sanity/lib/client";
import { PortableText } from "next-sanity";
import { notFound } from "next/navigation";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";
import { formatEuro } from "@/lib/price";
import {
  PRODUCT_QUERY,
  PRODUCT_SLUGS_QUERY,
  type ProductDetail,
} from "@/sanity/lib/queries";

import AddToCartButton from "@/app/components/products/product/add-to-cart-button";

type Props = {
  params: Promise<{ product: string }>;
};

// Memoized so generateMetadata and the page share a single Sanity request.
const getProduct = cache((slug: string) =>
  client.fetch<ProductDetail | null>(PRODUCT_QUERY, { slug }),
);

// Re-fetch from Sanity at most once per minute, so Studio edits show up without a redeploy.
export const revalidate = 60;

// Prerender the known products; new slugs are rendered on first request.
export async function generateStaticParams() {
  const slugs = await client.fetch<string[]>(PRODUCT_SLUGS_QUERY);
  return slugs.map((product) => ({ product }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product: productSlug } = await params;
  const product = await getProduct(productSlug);
  if (!product) return {};

  return {
    // A Sanity SEO title is used as-is; the fallback goes through the layout template.
    title: product.seo?.title
      ? { absolute: product.seo.title }
      : `${product.name} huren`,
    description: product.seo?.description || product.summary || undefined,
    alternates: { canonical: `/huren/${productSlug}` },
    ...(product.seo?.noIndex && { robots: { index: false, follow: false } }),
  };
}

export default async function ProductPage({ params }: Props) {
  const { product: productSlug } = await params;

  const product = await getProduct(productSlug);

  if (!product) notFound();
  const mainImage = product.images?.[0];

  return (
    <main className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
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
          {product.price != null && (
            <div className="flex items-end">
              <h3 className="text-h3">{formatEuro(product.price)}</h3>
              <section className="mb-1 indent-1">/1 dag</section>
              <section className="mb-1 indent-1 text-text-soft">exl. BTW</section>
            </div>
          )}
          <div className="py-6 text-sm">
            {product.body && <PortableText value={product.body} />}
          </div>
          <AddToCartButton slug={productSlug} />
        </div>
      </div>
    </main>
  );
}
