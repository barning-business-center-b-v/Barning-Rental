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

/** Excl. BTW. Only `price` (the day price) is set on every product. */
export type RentalPrices = {
  price: number | null;
  succeeding_day_price: number | null;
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
 * - Every other day costs the succeeding day price, except the first day of the
 *   rental. Without a succeeding day price they all cost the day price.
 */
export function rentalPrice(
  { price, succeeding_day_price, weekend_price, week_price }: RentalPrices,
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
  // False when the rental starts with a week or weekend
  let startsWithDay = weeks == 0;
  if (weekend_price != null) {
    for (let date = from; date <= endDate; date = addDays(date, 1)) {
      const friday = addDays(date, -3);
      if (!isMonday(date) || friday < from) continue;
      weekends++;
      if (friday == startDate) startsWithDay = false;
      // A Friday that ends a week isn't one of the remaining days
      days -= weeks > 0 && friday == from ? 3 : 4;
    }
  }

  const laterDay = succeeding_day_price ?? price;
  const dayTotal = startsWithDay
    ? price + (days - 1) * laterDay
    : days * laterDay;

  return roundCents(
    weeks * (week_price ?? 0) + weekends * (weekend_price ?? 0) + dayTotal,
  );
}
