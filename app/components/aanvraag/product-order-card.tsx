import { client } from "@/sanity/lib/client";
import InquiryList from "./inquiry-list";

export default async function ProductOrderCard() {
  const products = await client.fetch(`
    *[_type == "product"]{ "slug": slug.current, name, "image": image.asset->url }
  `);

  return <InquiryList products={products} />;
}
