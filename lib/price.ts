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
