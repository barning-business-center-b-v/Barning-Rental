import NavBar from "@/app/components/navbar/navbar";
import { client } from "@/sanity/lib/client";
import { notFound } from "next/navigation";

type Product = {
  name: string;
  description: string;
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

  if (!product) notFound();

  return (
    <main>
      <NavBar />
      <h1>{product.name}</h1>
      <p>{product.description}</p>
    </main>
  );
}
