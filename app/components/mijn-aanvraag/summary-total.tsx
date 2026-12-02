"use client";

import { useInquiry } from "@/lib/inquiry-context";
import { rentalDays } from "@/lib/inquiry-schema";
import {
  BTW_PERCENTAGE,
  formatEuro,
  includeBtw,
  rentalPrice,
  totalBtw,
  type RentalPrices,
} from "@/lib/price";
import { deliveryOption } from "@/lib/delivery";

type ProductPrice = { slug: string } & RentalPrices;

function Line({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <li className={`flex justify-between gap-4 ${className ?? ""}`}>
      <span className="shrink-0">{label}</span>
      <span className="text-right">{value}</span>
    </li>
  );
}

export default function SummaryLines({
  products,
}: {
  products: ProductPrice[];
}) {
  const { items, loaded, period, delivery } = useInquiry();
  const transport = deliveryOption(delivery);

  const days =
    period.startDate && period.endDate
      ? rentalDays(period.startDate, period.endDate)
      : null;

  // Products without a price count as 0
  const sumItems = (priceOf: (product: ProductPrice) => number | null) =>
    items.reduce((sum, item) => {
      const product = products.find((p) => p.slug == item.slug);
      return sum + ((product && priceOf(product)) ?? 0) * item.quantity;
    }, 0);

  // Wait until localStorage is read, to avoid flashing a wrong total
  const hasItems = loaded && items.length > 0;
  const articles =
    hasItems && days != null
      ? sumItems((p) => rentalPrice(p, period.startDate, period.endDate))
      : null;
  // Only total up once everything that has a price is picked
  const exclBtw =
    articles != null && transport ? articles + transport.price : null;

  return (
    <ul>
      <Line
        label="Artikelen"
        value={
          !hasItems
            ? "-"
            : articles == null
              ? // Without a period, show the day price so it doesn't look final
                `${formatEuro(sumItems((p) => p.price))} per dag`
              : formatEuro(articles)
        }
      />
      <Line
        label="Verzendkosten"
        value={transport ? formatEuro(transport.price) : "-"}
      />
      <Line
        label="Periode"
        value={days == null ? "-" : days == 1 ? "1 dag" : `${days} dagen`}
      />
      <Line label="Levering" value={transport?.label ?? "-"} />
      <Line
        label={`BTW (${BTW_PERCENTAGE * 100}%)`}
        value={exclBtw == null ? "-" : formatEuro(totalBtw(exclBtw))}
        className="mt-4 border-t border-line pt-4"
      />
      <Line
        label="Totaal incl. BTW"
        value={exclBtw == null ? "-" : formatEuro(includeBtw(exclBtw))}
        className="font-semibold"
      />
    </ul>
  );
}
