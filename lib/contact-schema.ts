// Single source of truth for validating a contact message.
// Used by the ContactForm (client) and the /api/contact route (server).

import { z } from "zod";
import { customerInfoSchema, normalizePhone, PHONE } from "./inquiry-schema";

// Upper bound, so one request can't produce a huge email
const MAX_MESSAGE = 5000;

export const contactSchema = z.object({
  name: customerInfoSchema.shape.name,
  email: customerInfoSchema.shape.email,
  phone: z
    .string()
    .transform(normalizePhone)
    .refine(
      (value) => value == "" || PHONE.test(value),
      "Vul een geldig Nederlands telefoonnummer in, bijv. 06-12345678",
    )
    .default(""),
  message: z
    .string()
    .trim()
    .min(1, "Vul uw bericht in")
    .max(MAX_MESSAGE, `Gebruik maximaal ${MAX_MESSAGE} tekens`),
});

export type ContactField = keyof z.input<typeof contactSchema>;
