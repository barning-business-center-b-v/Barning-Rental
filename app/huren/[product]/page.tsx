import NavBar from "@/app/components/navbar/navbar";
import { client } from "@/sanity/lib/client";
import { SanityImageSource } from "@sanity/image-url";
import { notFound } from "next/navigation";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";

type Product = {
  name: string;
  description: string;
  images?: SanityImageSource & { alt?: string }[];
};

type Props = {
  params: Promise<{ product: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { product: productSlug } = await params;

  const product = await client.fetch<Product | null>(
    `*[_type == "product" && slug.current == $slug][0]`,
    { slug: productSlug },
  );
  console.log(product);

  if (!product) notFound();
  const mainImage = product.images?.[0];

  return (
    <main>
      <NavBar />
      <h1>{product.name}</h1>

      {mainImage && (
        <Image
          src={urlFor(mainImage).width(128).height(128).url()}
          alt={mainImage.alt ?? product.name}
          width={128}
          height={128}
        />
      )}
      <p>{product.description}</p>
    </main>
  );
}
