import type { Metadata } from "next";
import { cache } from "react";
import { client } from "@/sanity/lib/client";
import { PortableText } from "next-sanity";
import { notFound } from "next/navigation";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";
import { pageMetadata, pages, productDescription } from "@/lib/seo";
import {
  PRODUCT_QUERY,
  PRODUCT_SLUGS_QUERY,
  type ProductDetail,
} from "@/sanity/lib/queries";

import AddToCartButton from "@/app/components/products/add-to-cart-button";
import ProductPrice from "@/app/components/products/product-price";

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
  if (!product) return pageMetadata(pages.notFound);

  const metadata = pageMetadata(
    {
      // The fallback title goes through the layout template
      title: `${product.name} huren`,
      description: productDescription(product.name),
      path: `/huren/${productSlug}`,
    },
    {
      // A Sanity SEO title is used as-is
      title: product.seo?.title ? { absolute: product.seo.title } : undefined,
      description: product.seo?.description || product.summary || undefined,
      noIndex: product.seo?.noIndex,
    },
  );
  const image = product.images?.[0];
  if (image) {
    // Share previews show the product photo instead of the site-wide image
    metadata.openGraph = {
      ...metadata.openGraph,
      images: [
        {
          url: urlFor(image)
            .width(1200)
            .height(630)
            .fit("fill")
            .bg("ffffff")
            .url(),
          width: 1200,
          height: 630,
          alt: image.alt ?? product.name,
        },
      ],
    };
  }
  return metadata;
}

export default async function ProductPage({ params }: Props) {
  const { product: productSlug } = await params;

  const product = await getProduct(productSlug);

  if (!product) notFound();
  const mainImage = product.images?.[0];

  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
      <div className="pt-16">
        <p className="text-purple-deep font-semibold">{product.category}</p>
        <h1 className="py-2 text-3xl sm:text-h2">{product.name}</h1>
      </div>
      <div className=" grid gap-8 py-6 md:grid-cols-2 md:gap-16 md:py-8">
        <div>
          {mainImage && (
            <Image
              className="mx-auto overflow-hidden rounded-2xl border md:mx-0"
              // 2x the display width; the original upload can be much larger
              src={urlFor(mainImage).width(952).fit("max").url()}
              alt={mainImage.alt ?? product.name}
              width={476}
              height={476}
              sizes="(min-width: 768px) 476px, 100vw"
            />
          )}
        </div>
        <div className="">
          {product.price != null && (
            <ProductPrice price={product.price} size="lg" unit="dag" />
          )}
          {product.weekend_price != null && (
            <ProductPrice
              price={product.weekend_price}
              unit="weekend"
              size="sm"
            />
          )}
          <div className="py-6 text-sm">
            {product.body && <PortableText value={product.body} />}
          </div>
          <AddToCartButton slug={productSlug} />
        </div>
      </div>
    </div>
  );
}
