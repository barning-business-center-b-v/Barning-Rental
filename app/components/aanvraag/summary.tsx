import { client } from "@/sanity/lib/client";
import SummaryLines from "./summary-total";

export default async function Summary() {
  const products = await client.fetch(`
    *[_type == "product"]{
      "slug": slug.current,
      price
    }
  `);

  return (
    <>
      <div className="w-full shrink-0 border p-6 sm:p-8 lg:w-2/6 lg:self-start rounded-md border-navy">
        <h2 className="text-h3">Overzicht</h2>
        <div className="pt-8">
          <SummaryLines products={products} />
        </div>
      </div>
    </>
  );
}
