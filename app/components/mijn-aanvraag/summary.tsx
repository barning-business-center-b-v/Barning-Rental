import SummaryLines from "./summary-total";
import { getInquiryProducts } from "./get-inquiry-products";

export default async function Summary() {
  // Only what the totals need goes to the client component
  const products = (await getInquiryProducts()).map(
    ({ slug, price, succeeding_day_price, weekend_price, week_price }) => ({
      slug,
      price,
      succeeding_day_price,
      weekend_price,
      week_price,
    }),
  );

  return (
    <div className="w-full shrink-0 border p-6 sm:p-8 lg:w-2/6 lg:self-start rounded-md border-navy">
      <h2 className="text-h3">Overzicht</h2>
      <div className="pt-8">
        <SummaryLines products={products} />
      </div>
    </div>
  );
}
