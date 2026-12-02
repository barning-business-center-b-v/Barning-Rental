// Single source of truth for validating an inquiry.
// Used by the CustomerInfoForm (client) and the /api/send route (server).

import { z } from "zod";
import { DELIVERY_IDS } from "./delivery";

/** Today as YYYY-MM-DD in Dutch time, so client and server agree on "today". */
function todayInNL() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Amsterdam",
  }).format(new Date());
}

// Dates are YYYY-MM-DD strings, so do the math in UTC to avoid time zone shifts
export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function isWeekend(date: string) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day == 0 || day == 6;
}

/** Number of rental days, counting both the start and end date. */
export function rentalDays(startDate: string, endDate: string) {
  const ms =
    new Date(`${endDate}T00:00:00Z`).getTime() -
    new Date(`${startDate}T00:00:00Z`).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

/** Earliest allowed start date: one week from today. */
export function earliestStartDate() {
  return addDays(todayInNL(), 7);
}

// 1234 AB (space optional, letters SA/SD/SS are not used in NL postcodes)
const POSTCODE = /^[1-9][0-9]{3} ?(?!SA|SD|SS)[A-Z]{2}$/;

// Mobile and landline numbers: 06-12345678, 0612345678, +31612345678, 070-5142222
export const PHONE = /^(?:0|\+31|0031)[1-9][0-9]{8}$/;

/** Strips the spaces and punctuation people type in phone numbers. */
export const normalizePhone = (value: string) =>
  value.replace(/[\s\-().]/g, "");

// Upper bounds, so one request can't produce a huge email
const MAX_ITEMS = 50;
const MAX_QUANTITY = 999;
const MAX_RENTAL_DAYS = 365;

// Free text ends up in the email (and the name in its subject), so no line
// breaks or other control characters
const CONTROL_CHARS = /\p{Cc}/u;

const textField = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Gebruik maximaal ${max} tekens`)
    .refine(
      (value) => !CONTROL_CHARS.test(value),
      "Gebruik geen regeleinden of speciale tekens",
    );

const dateField = (requiredMessage: string) =>
  z
    .string()
    .min(1, requiredMessage)
    .pipe(z.iso.date("Kies een geldige datum"))
    .refine(
      (date) => !isWeekend(date),
      "Kies een werkdag (maandag t/m vrijdag)",
    );

const datesSchema = z.object({
  startDate: dateField("Kies een begindatum").refine(
    (date) => date >= earliestStartDate(),
    "De begindatum moet minimaal een week vanaf vandaag liggen",
  ),
  endDate: dateField("Kies een einddatum"),
});

export const customerInfoSchema = z
  .object({
    company: textField(100).default(""),
    name: textField(100)
      .pipe(z.string().min(1, "Vul uw naam in"))
      .pipe(z.string().min(2, "Vul minimaal 2 tekens in")),
    email: z
      .string()
      .trim()
      .min(1, "Vul uw e-mailadres in")
      .max(254, "Vul een geldig e-mailadres in")
      .pipe(z.email("Vul een geldig e-mailadres in")),
    phone: z
      .string()
      .trim()
      .min(1, "Vul uw telefoonnummer in")
      .transform(normalizePhone)
      .refine(
        (value) => PHONE.test(value),
        "Vul een geldig Nederlands telefoonnummer in, bijv. 06-12345678",
      ),
    street: textField(200).pipe(
      z.string().min(1, "Vul uw straat en huisnummer in"),
    ),
    postalCode: z
      .string()
      .trim()
      .toUpperCase()
      .min(1, "Vul uw postcode in")
      .regex(POSTCODE, "Vul een geldige postcode in, bijv. 1234 AB")
      .transform((value) => `${value.slice(0, 4)} ${value.slice(-2)}`),
    city: textField(100).pipe(z.string().min(1, "Vul uw plaats in")),
    ...datesSchema.shape,
    delivery: z.enum(DELIVERY_IDS, "Kies hoe u de artikelen wilt ontvangen"),
    items: z
      .array(
        z.object({
          slug: z.string().min(1).max(200),
          quantity: z
            .number()
            .int()
            .min(1)
            .max(MAX_QUANTITY, `Kies maximaal ${MAX_QUANTITY} stuks per product`),
        }),
      )
      .min(1, "Uw aanvraag is nog leeg. Voeg eerst een product toe.")
      .max(MAX_ITEMS, `Kies maximaal ${MAX_ITEMS} verschillende producten`),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "De einddatum mag niet voor de begindatum liggen",
    path: ["endDate"],
    // Also check this while other fields are still invalid
    when: (payload) => datesSchema.safeParse(payload.value).success,
  })
  .refine(
    (data) => rentalDays(data.startDate, data.endDate) <= MAX_RENTAL_DAYS,
    {
      message: `Kies een huurperiode van maximaal ${MAX_RENTAL_DAYS} dagen`,
      path: ["endDate"],
      when: (payload) => datesSchema.safeParse(payload.value).success,
    },
  );

type CustomerInfoInput = z.input<typeof customerInfoSchema>;
export type CustomerInfoField = Exclude<keyof CustomerInfoInput, "items">;

/** First error message per field, e.g. { email: "Vul een geldig e-mailadres in" } */
export function fieldErrors<Field extends string = keyof CustomerInfoInput>(
  error: z.ZodError,
) {
  const errors: Partial<Record<Field, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as Field;
    errors[field] ??= issue.message;
  }
  return errors;
}
