"use client";

import { useInquiry } from "@/lib/inquiry-context";
import { rentalDays } from "@/lib/inquiry-schema";

type ProductPrice = {
  slug: string;
  // Price per day
  price?: number;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

/** Days in the picked period, or null until both dates are picked. */
function usePeriodDays() {
  const { period } = useInquiry();
  return period.startDate && period.endDate
    ? rentalDays(period.startDate, period.endDate)
    : null;
}

export default function SummaryTotal({
  products,
}: {
  products: ProductPrice[];
}) {
  const { items, loaded } = useInquiry();
  const days = usePeriodDays();

  // Wait until localStorage is read, to avoid flashing a wrong total
  if (!loaded || items.length === 0) return <span>-</span>;

  const perDay = items.reduce((sum, item) => {
    const product = products.find((p) => p.slug == item.slug);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  // Without a period, show the day price so the total doesn't look final
  if (days == null) return <span>{formatPrice(perDay)} per dag</span>;

  return <span>{formatPrice(perDay * days)}</span>;
}

export function SummaryPeriod() {
  const days = usePeriodDays();
  if (days == null) return <span>-</span>;
  return <span>{days == 1 ? "1 dag" : `${days} dagen`}</span>;
}
