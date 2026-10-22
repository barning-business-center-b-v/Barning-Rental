import type { CustomerInfoField } from "@/lib/inquiry-schema";
import { DELIVERY_OPTIONS } from "@/lib/delivery";

// The rental period and delivery live in the inquiry context, so the summary
// can price them
export type TextFieldName = Exclude<
  CustomerInfoField,
  "startDate" | "endDate" | "delivery"
>;
export type Values = Record<TextFieldName, string>;

export const emptyValues: Values = {
  company: "",
  name: "",
  email: "",
  phone: "",
  street: "",
  postalCode: "",
  city: "",
};

// Order in which fields appear, used to focus the first invalid one
export const fieldOrder: CustomerInfoField[] = [
  ...(Object.keys(emptyValues) as TextFieldName[]),
  "startDate",
  "endDate",
  "delivery",
];

// Start and end date share one range picker
export const PERIOD_ID = "period";
export const deliveryId = (option: string) => `delivery-${option}`;
export const fieldId = (field: CustomerInfoField) =>
  field == "startDate" || field == "endDate"
    ? PERIOD_ID
    : field == "delivery"
      ? deliveryId(DELIVERY_OPTIONS[0].id)
      : field;

export const inputClass =
  "w-full rounded-md border border-line bg-paper px-3 py-2 text-base outline-none focus-visible:border-purple-deep focus-visible:ring-3 focus-visible:ring-purple-deep/25 aria-invalid:border-destructive aria-invalid:ring-destructive/20";
