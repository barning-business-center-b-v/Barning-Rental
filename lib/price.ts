import { addDays, rentalDays } from "./inquiry-schema";

export const BTW_PERCENTAGE = 0.21;

// Round to whole cents, not whole euros
function roundCents(bedrag: number): number {
    return Math.round(bedrag * 100) / 100;
}

export function totalBtw(exclBtw: number): number{
    return roundCents(exclBtw * BTW_PERCENTAGE)
}

// Built from the rounded BTW, so excl. + BTW always adds up to incl.
export function includeBtw(exclBtw: number): number {
    return roundCents(exclBtw + totalBtw(exclBtw));
}

const formatter = new Intl.NumberFormat("nl-NL", {
  style: "currency",
  currency: "EUR",
});

export const formatEuro = (bedrag: number) => formatter.format(bedrag);

/** Excl. BTW. Only some products have a separate weekend or week price. */
export type RentalPrices = {
  price: number | null;
  weekend_price: number | null;
  week_price: number | null;
};

const isMonday = (date: string) =>
  new Date(`${date}T00:00:00Z`).getUTCDay() == 1;

/**
 * Price of one product for the whole rental period, excl. BTW. Null without a
 * day price.
 * - A week runs to the same weekday (Wednesday to Wednesday), and the next week
 *   starts on that day: Wednesday to Wednesday two weeks later is 2 weeks.
 * - A weekend is Friday to Monday, because we are closed on weekends.
 * - Every other day costs the day price.
 */
export function rentalPrice(
  { price, weekend_price, week_price }: RentalPrices,
  startDate: string,
  endDate: string,
): number | null {
  if (price == null) return null;

  const weeks =
    week_price == null
      ? 0
      : Math.floor((rentalDays(startDate, endDate) - 1) / 7);
  // The return day of the last week, which is already paid for
  const from = addDays(startDate, weeks * 7);
  let days = rentalDays(from, endDate) - (weeks > 0 ? 1 : 0);

  let weekends = 0;
  if (weekend_price != null) {
    for (let date = from; date <= endDate; date = addDays(date, 1)) {
      const friday = addDays(date, -3);
      if (!isMonday(date) || friday < from) continue;
      weekends++;
      // A Friday that ends a week isn't one of the remaining days
      days -= weeks > 0 && friday == from ? 3 : 4;
    }
  }

  return roundCents(
    weeks * (week_price ?? 0) + weekends * (weekend_price ?? 0) + days * price,
  );
}
