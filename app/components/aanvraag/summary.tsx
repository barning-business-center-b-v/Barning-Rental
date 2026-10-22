import { client } from "@/sanity/lib/client";
import SummaryTotal, { SummaryPeriod } from "./summary-total";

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
          <ul>
            <li className="flex justify-between">
              <span>Artikelen</span>
              <SummaryTotal products={products} />
            </li>
            <li className="flex justify-between">
              <span>Verzendkosten</span>
              <span>-</span>
            </li>
            <li className="flex justify-between">
              <span>Periode</span>
              <SummaryPeriod />
            </li>
            <li className="flex justify-between">
              <span>Levering</span>
              <span>-</span>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
