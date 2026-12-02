"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { contactSchema, type ContactField } from "@/lib/contact-schema";
import { fieldErrors } from "@/lib/inquiry-schema";
import FieldError from "../mijn-aanvraag/customer-info/field-error";
import { inputClass } from "../mijn-aanvraag/customer-info/fields";
import FormAlert from "../mijn-aanvraag/customer-info/form-alert";
import TextField from "../mijn-aanvraag/customer-info/text-field";
import TurnstileWidget from "../mijn-aanvraag/turnstile-widget";

const emptyValues: Record<ContactField, string> = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

// Order in which fields appear, used to focus the first invalid one
const fieldOrder = Object.keys(emptyValues) as ContactField[];

const messageErrorId = "message-error";

export default function ContactForm() {
  const [values, setValues] = useState(emptyValues);
  const [touched, setTouched] = useState<
    Partial<Record<ContactField, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "error" | "botcheck"
  >("idle");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  // Changing this remounts the Turnstile widget for a fresh token
  const [turnstileKey, setTurnstileKey] = useState(0);

  const result = contactSchema.safeParse(values);
  const errors = result.success ? {} : fieldErrors<ContactField>(result.error);

  // Props shared by every field; errors only show after leaving a field or
  // after trying to send
  const field = (name: ContactField) => ({
    name,
    value: values[name],
    error: touched[name] || submitted ? errors[name] : undefined,
    onChange: (value: string) =>
      setValues((prev) => ({ ...prev, [name]: value })),
    onBlur: () => setTouched((prev) => ({ ...prev, [name]: true })),
  });
  const message = field("message");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status == "sending") return;
    setSubmitted(true);

    if (!result.success) {
      const firstInvalid = fieldOrder.find((name) => errors[name]);
      if (firstInvalid) document.getElementById(firstInvalid)?.focus();
      return;
    }

    if (!turnstileToken) {
      setStatus("botcheck");
      return;
    }

    setStatus("sending");
    // A token can only be used once, so always start over with a new one
    setTurnstileToken(null);
    setTurnstileKey((key) => key + 1);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken }),
      });
      if (response.status == 403) {
        setStatus("botcheck");
        return;
      }
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status == "sent") {
    return (
      <div
        role="status"
        className="rounded-md border border-navy bg-paper p-6 sm:p-8"
      >
        <h2 className="text-h4">Bedankt voor uw bericht!</h2>
        <p className="mt-2 text-text-soft">
          We hebben uw bericht goed ontvangen en nemen zo snel mogelijk contact
          met u op.
        </p>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="contact-form-title"
      className="rounded-md border border-line bg-paper p-6 sm:p-8"
    >
      <h2 id="contact-form-title" className="text-h4 text-navy">
        Liever contact via e-mail?
      </h2>
      <p className="text-sm">
        Gebruik onderstaand contactformulier om vragen te stellen die geen spoed
        hebben. Bijvoorbeeld over onze Portobox©, portofoons, spreeksleutels en
        al onze overige verhuuroplossingen.{" "}
      </p>

      <div className="mt-6 grid gap-5">
        <TextField {...field("name")} label="Naam*" autoComplete="name" />
        <TextField
          {...field("email")}
          label="E-mailadres*"
          type="email"
          autoComplete="email"
        />
        <TextField
          {...field("phone")}
          label="Telefoonnummer"
          type="tel"
          autoComplete="tel"
          optional
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="message" className="font-semibold">
            Bericht
          </label>
          <textarea
            id="message*"
            name="message"
            rows={6}
            value={message.value}
            onChange={(e) => message.onChange(e.target.value)}
            onBlur={message.onBlur}
            aria-invalid={message.error ? true : undefined}
            aria-describedby={message.error ? messageErrorId : undefined}
            aria-required
            className={inputClass}
          />
          <FieldError id={messageErrorId} error={message.error} />
        </div>
      </div>

      <TurnstileWidget key={turnstileKey} onToken={setTurnstileToken} />

      {status == "error" && (
        <FormAlert>
          Er ging iets mis bij het versturen van uw bericht. Uw gegevens zijn
          bewaard; probeer het later opnieuw of neem telefonisch contact met ons
          op.
        </FormAlert>
      )}
      {status == "botcheck" && (
        <FormAlert>
          De beveiligingscontrole is nog niet voltooid of mislukt. Wacht tot de
          controle hierboven klaar is en probeer het opnieuw.
        </FormAlert>
      )}

      <Button
        type="submit"
        disabled={status == "sending"}
        className="mt-6 w-full bg-navy py-6 text-lg font-semibold text-paper hover:bg-navy-ink sm:w-auto sm:px-12"
      >
        {status == "sending" ? "Bezig met versturen…" : "Bericht versturen"}
      </Button>
    </form>
  );
}
