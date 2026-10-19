import { Resend } from "resend";
import process from "process";
import { client } from "@/sanity/lib/client";
import { customerInfoSchema, fieldErrors } from "@/lib/inquiry-schema";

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
    const products: { slug: string; name: string }[] = await client.fetch(
      `*[_type == "product" && slug.current in $slugs]{ "slug": slug.current, name }`,
      { slugs: inquiry.items.map((i) => i.slug) },
    );
    const productList = inquiry.items
      .map((item) => {
        const name = products.find((p) => p.slug == item.slug)?.name;
        return `${item.quantity}x ${name ?? item.slug}`;
      })
      .join("\n");

    const { data, error } = await resend.emails.send({
      from: process.env.MAIL_FROM!,
      to: [process.env.MAIL_TO!],
      replyTo: inquiry.email,
      template: {
        id: "aanvraag-bevestiging",
        variables: {
          COMPANY_NAME: inquiry.company || "-",
          CUSTOMER_NAME: inquiry.name,
          CUSTOMER_EMAIL: inquiry.email,
          PHONE_NUMBER: inquiry.phone,
          CUSTOMER_ADDRESS: inquiry.street,
          //TODO: POSTAL_CODE: inquiry.postalCode,
          //TODO: CITY: inquiry.city,
          START_DATE: formatDate(inquiry.startDate),
          END_DATE: formatDate(inquiry.endDate),
        },
      },
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
