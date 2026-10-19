import { Resend } from "resend";
import process from "process";
import { client } from "@/sanity/lib/client";
import { customerInfoSchema, fieldErrors } from "@/lib/inquiry-schema";
import { renderEmail } from "@/app/components/email-template";

const resend = new Resend(process.env.RESEND_API_KEY);

function formatDate(date: string) {
  return new Intl.DateTimeFormat("nl-NL", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

export async function POST(request: Request) {
  // Never trust the client: validate again with the same schema
  const body: unknown = await request.json().catch(() => null);
  const parsed = customerInfoSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { errors: fieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const inquiry = parsed.data;

  try {
    // Prices come from Sanity, never from the request
    const products: { slug: string; name: string; price?: number }[] =
      await client.fetch(
        `*[_type == "product" && slug.current in $slugs]{ "slug": slug.current, name, price }`,
        { slugs: inquiry.items.map((i) => i.slug) },
      );
    const items = inquiry.items.map((item) => {
      const product = products.find((p) => p.slug == item.slug);
      return {
        name: product?.name ?? item.slug,
        quantity: item.quantity,
        price: product?.price,
      };
    });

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
      items,
    });

    // Two separate emails so each side replies to the other:
    // the customer replies to Barning, Barning replies to the customer
    const { data, error } = await resend.batch.send([
      {
        from: process.env.MAIL_FROM!,
        to: [inquiry.email],
        replyTo: process.env.MAIL_TO!,
        subject: "Aanvraagbevestiging",
        html,
      },
      {
        from: process.env.MAIL_FROM!,
        to: [process.env.MAIL_TO!],
        replyTo: inquiry.email,
        subject: `Nieuwe aanvraag van ${inquiry.company || inquiry.name}`,
        html,
      },
    ]);

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
