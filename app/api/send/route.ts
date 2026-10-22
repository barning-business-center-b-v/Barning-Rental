import { Resend } from "resend";
import { client } from "@/sanity/lib/client";
import {
  customerInfoSchema,
  fieldErrors,
  rentalDays,
} from "@/lib/inquiry-schema";
import { renderEmail } from "@/app/components/email-template";
import { deliveryOption } from "@/lib/delivery";
import { verifyTurnstile } from "@/lib/turnstile";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("nl-NL", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

// Only generic errors go to the browser; details are logged on the server
const serverError = () =>
  Response.json({ error: "send_failed" }, { status: 500 });

/** The mail settings, or null (and a log line) when one is missing. */
function mailEnv() {
  const env = {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.MAIL_FROM,
    to: process.env.MAIL_TO,
  };
  const missing = Object.entries({
    RESEND_API_KEY: env.apiKey,
    MAIL_FROM: env.from,
    MAIL_TO: env.to,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length > 0) {
    console.error(`Missing environment variable(s): ${missing.join(", ")}`);
    return null;
  }
  return env as { apiKey: string; from: string; to: string };
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);

  // Block bots before doing anything else
  const token =
    typeof body == "object" && body != null && "turnstileToken" in body
      ? body.turnstileToken
      : null;
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    null;
  try {
    if (!(await verifyTurnstile(token, ip))) {
      return Response.json({ error: "turnstile" }, { status: 403 });
    }
  } catch (error) {
    console.error(error);
    return Response.json({ error: "turnstile" }, { status: 500 });
  }

  // Never trust the client: validate again with the same schema
  const parsed = customerInfoSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { errors: fieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const inquiry = parsed.data;

  const env = mailEnv();
  if (!env) return serverError();

  try {
    // Prices come from Sanity, never from the request
    const products = await client.fetch<
      { slug: string; name: string; price?: number }[]
    >(
      `*[_type == "product" && slug.current in $slugs]{ "slug": slug.current, name, price }`,
      { slugs: inquiry.items.map((i) => i.slug) },
    );

    // Only known products end up in the email, so a request can't put its
    // own text in a message sent from our domain
    const items = [];
    for (const item of inquiry.items) {
      const product = products.find((p) => p.slug == item.slug);
      if (!product) {
        return Response.json(
          { errors: { items: "Een of meer producten bestaan niet meer." } },
          { status: 400 },
        );
      }
      items.push({
        name: product.name,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Built in code instead of a Resend template: template variables are
    // limited to 2,000 characters, too short for a long product list
    const html = await renderEmail({
      company: inquiry.company,
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      address: `${inquiry.street}, ${inquiry.postalCode} ${inquiry.city}`,
      startDate: formatDate(inquiry.startDate),
      endDate: formatDate(inquiry.endDate),
      days: rentalDays(inquiry.startDate, inquiry.endDate),
      // The schema only accepts known ids, and the price comes from our list
      delivery: deliveryOption(inquiry.delivery)!,
      items,
    });

    // Two separate emails so each side replies to the other:
    // the customer replies to Barning, Barning replies to the customer
    const resend = new Resend(env.apiKey);
    const { data, error } = await resend.batch.send([
      {
        from: env.from,
        to: [inquiry.email],
        replyTo: env.to,
        subject: "Aanvraagbevestiging",
        html,
      },
      {
        from: env.from,
        to: [env.to],
        replyTo: inquiry.email,
        subject: `Nieuwe aanvraag van ${inquiry.company || inquiry.name}`,
        html,
      },
    ]);

    if (error) {
      console.error("Resend error:", error);
      return serverError();
    }

    return Response.json(data);
  } catch (error) {
    console.error("Sending inquiry failed:", error);
    return serverError();
  }
}
