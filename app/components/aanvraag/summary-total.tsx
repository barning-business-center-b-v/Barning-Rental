"use client";

import { useInquiry } from "@/lib/inquiry-context";
import { rentalDays } from "@/lib/inquiry-schema";
import { BTW_PERCENTAGE, formatEuro, includeBtw, totalBtw } from "@/lib/price";

type ProductPrice = {
  slug: string;
  // Price per day, excl. BTW
  price?: number;
};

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
    <li className={`flex justify-between ${className ?? ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </li>
  );
}

export default function SummaryLines({
  products,
}: {
  products: ProductPrice[];
}) {
  const { items, loaded, period } = useInquiry();

  const days =
    period.startDate && period.endDate
      ? rentalDays(period.startDate, period.endDate)
      : null;

  const perDay = items.reduce((sum, item) => {
    const product = products.find((p) => p.slug == item.slug);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  // Wait until localStorage is read, to avoid flashing a wrong total
  const hasItems = loaded && items.length > 0;
  const exclBtw = hasItems && days != null ? perDay * days : null;

  return (
    <ul>
      <Line
        label="Artikelen"
        value={
          !hasItems
            ? "-"
            : exclBtw == null
              ? // Without a period, show the day price so it doesn't look final
                `${formatEuro(perDay)} per dag`
              : formatEuro(exclBtw)
        }
      />
      <Line label="Verzendkosten" value="-" />
      <Line
        label="Periode"
        value={days == null ? "-" : days == 1 ? "1 dag" : `${days} dagen`}
      />
      <Line label="Levering" value="-" />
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
