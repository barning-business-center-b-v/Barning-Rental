import { EmailTemplate } from "@/app/components/email-template";
import { Resend } from "resend";
import process from "process";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST() {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.MAIL_FROM!,
      to: [process.env.MAIL_TO!],
      subject: 'Aanvraag Barning Rental',
      react: EmailTemplate({ firstName: 'John' }),
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}