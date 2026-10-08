import { client } from "@/sanity/lib/client";
import { SanityImageSource } from "@sanity/image-url";
import { PortableText, PortableTextBlock } from "next-sanity";
import { notFound } from "next/navigation";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";

type Product = {
  name: string;
  images?: (SanityImageSource & { alt?: string })[];
  body?: PortableTextBlock[];
};

type Props = {
  params: Promise<{ product: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { product: productSlug } = await params;

  const product = await client.fetch<Product | null>(
    `*[_type == "product" && slug.current == $slug][0]{
    name,
    images,
    body}`,
    { slug: productSlug },
  );
  console.log(product);

  if (!product) notFound();
  const mainImage = product.images?.[0];

  return (
    <main>
      <h1>{product.name}</h1>

      {mainImage && (
        <Image
          src={urlFor(mainImage).width(128).height(128).url()}
          alt={mainImage.alt ?? product.name}
          width={128}
          height={128}
        />
      )}
      <PortableText value={product.body} />
    </main>
  );
}
