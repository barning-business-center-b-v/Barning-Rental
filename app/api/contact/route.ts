import { Resend } from "resend";
import { contactSchema, type ContactField } from "@/lib/contact-schema";
import { fieldErrors } from "@/lib/inquiry-schema";
import { mailEnv } from "@/lib/mail";
import { verifyTurnstile } from "@/lib/turnstile";

// Only generic errors go to the browser; details are logged on the server
const serverError = () =>
  Response.json({ error: "send_failed" }, { status: 500 });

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
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { errors: fieldErrors<ContactField>(parsed.error) },
      { status: 400 },
    );
  }
  const { name, email, phone, message } = parsed.data;

  const env = mailEnv();
  if (!env) return serverError();

  try {
    // Only to Barning, not a copy to the visitor: otherwise anyone could send
    // their own text to any address from our domain
    const resend = new Resend(env.apiKey);
    const { error } = await resend.emails.send({
      from: env.from,
      to: [env.to],
      replyTo: email,
      subject: `Nieuw bericht van ${name}`,
      text: [
        `Naam: ${name}`,
        `E-mail: ${email}`,
        `Tel: ${phone || "-"}`,
        "",
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("Resend error:", error);
      return serverError();
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Sending contact message failed:", error);
    return serverError();
  }
}
