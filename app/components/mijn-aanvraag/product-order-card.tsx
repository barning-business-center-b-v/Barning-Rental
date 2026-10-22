import { client } from "@/sanity/lib/client";
import InquiryList from "./inquiry-list";

export default async function ProductOrderCard() {
  const products = await client.fetch(`
    *[_type == "product"]{ 
      "slug": slug.current, 
      name, 
      "image": images[0],  
      "category": category->{ title, "slug": slug.current } 
    }
  `);

  return <InquiryList products={products} />;
}
