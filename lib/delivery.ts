// Transport options on /mijn-aanvraag. Prices are excl. BTW and charged once
// per inquiry, not per day. Shared by the form, summary and /api/send.

export const DELIVERY_OPTIONS = [
  { id: "gls", label: "Bezorgd door GLS", price: 14.46 },
  { id: "pickup", label: "Zelf ophalen", price: 0 },
  { id: "own-15", label: "Eigen dienst binnen 15 km van Rijnsburg", price: 25 },
  { id: "own-25", label: "Eigen dienst binnen 25 km van Rijnsburg", price: 35 },
] as const;

export type DeliveryId = (typeof DELIVERY_OPTIONS)[number]["id"];

export const DELIVERY_IDS = DELIVERY_OPTIONS.map((o) => o.id) as [
  DeliveryId,
  ...DeliveryId[],
];

export function deliveryOption(id: string) {
  return DELIVERY_OPTIONS.find((o) => o.id == id);
}
