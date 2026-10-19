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

// ITEMS_HTML is inserted unescaped ({{{ }}}), so escape everything we put in it
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

const cell = "padding:8px 12px;border-bottom:1px solid #e4e1da;";
const right = `${cell}text-align:right;`;

type ItemRow = { name: string; quantity: number; price?: number };

function itemsTable(rows: ItemRow[]) {
  // Products without a price count as 0, like the total on /mijn-aanvraag
  const total = rows.reduce(
    (sum, row) => sum + (row.price ?? 0) * row.quantity,
    0,
  );
  const body = rows
    .map((row) => {
      const price = row.price == null ? "-" : formatPrice(row.price);
      const subtotal =
        row.price == null ? "-" : formatPrice(row.price * row.quantity);
      return `<tr><td style="${cell}">${escapeHtml(row.name)}</td><td style="${right}">${row.quantity}</td><td style="${right}">${price}</td><td style="${right}">${subtotal}</td></tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;"><thead><tr><th align="left" style="${cell}">Product</th><th align="right" style="${cell}">Aantal</th><th align="right" style="${cell}">Prijs per stuk</th><th align="right" style="${cell}">Subtotaal</th></tr></thead><tbody>${body}</tbody><tfoot><tr><td colspan="3" style="${cell}font-weight:bold;">Totaal</td><td style="${right}font-weight:bold;">${formatPrice(total)}</td></tr></tfoot></table>`;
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
    const itemsHtml = itemsTable(
      inquiry.items.map((item) => {
        const product = products.find((p) => p.slug == item.slug);
        return {
          name: product?.name ?? item.slug,
          quantity: item.quantity,
          price: product?.price,
        };
      }),
    );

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
          ITEMS_HTML: itemsHtml,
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
