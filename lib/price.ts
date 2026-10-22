export const BTW_PERCENTAGE = 0.21;

export function includeBtw(exclBtw: number): number {
    return Math.round(exclBtw * (1 + BTW_PERCENTAGE));
}

export function totalBtw(exclBtw: number): number{
    return Math.round(exclBtw * BTW_PERCENTAGE)
}

const formatter = new Intl.NumberFormat("nl-NL", {
  style: "currency",
  currency: "EUR",
});

export const formatEuro = (bedrag: number) => formatter.format(bedrag);