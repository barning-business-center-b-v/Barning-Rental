import { Button } from "@/components/ui/button";
import Link from "next/link";
import { client } from "@/sanity/lib/client";
import SummaryTotal from "./summary-total";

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
        <h2 className="text-h3">Samenvatting</h2>
        <div className="py-8">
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
              <span>-</span>
            </li>
            <li className="flex justify-between">
              <span>Levering</span>
              <span>-</span>
            </li>
          </ul>
        </div>

        <div className="flex justify-center">
          <Button className="bg-navy hover:bg-navy-ink py-6 px-4 w-full sm:w-auto sm:px-12 lg:w-full lg:px-4">
            <Link
              className="text-lg font-semibold text-paper"
              href="/mijn-aanvraag"
            >
              Aanvraag versturen
            </Link>
          </Button>
        </div>
      </div>
    </>
  );
}
