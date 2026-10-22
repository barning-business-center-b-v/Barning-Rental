"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useInquiry } from "@/lib/inquiry-context";
import TurnstileWidget from "./turnstile-widget";
import {
  customerInfoSchema,
  fieldErrors,
  type CustomerInfoField,
} from "@/lib/inquiry-schema";
import {
  emptyValues,
  fieldId,
  fieldOrder,
  type TextFieldName,
  type Values,
} from "./customer-info/fields";
import TextField from "./customer-info/text-field";
import PeriodField from "./customer-info/period-field";
import DeliveryField from "./customer-info/delivery-field";
import InquirySent from "./customer-info/inquiry-sent";
import FormAlert from "./customer-info/form-alert";

export default function CustomerInfoForm() {
  const { items, loaded, period, setPeriod, delivery, setDelivery, clear } =
    useInquiry();
  const [values, setValues] = useState<Values>(emptyValues);
  const [touched, setTouched] = useState<Partial<Record<CustomerInfoField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "error" | "botcheck"
  >("idle");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  // Changing this remounts the Turnstile widget for a fresh token
  const [turnstileKey, setTurnstileKey] = useState(0);

  const result = customerInfoSchema.safeParse({
    ...values,
    ...period,
    delivery,
    items,
  });
  const errors = result.success ? {} : fieldErrors(result.error);

  // Only show errors after leaving a field or after trying to send
  const visibleError = (field: CustomerInfoField) =>
    touched[field] || submitted ? errors[field] : undefined;

  const touch = (...fields: CustomerInfoField[]) =>
    setTouched((prev) => ({
      ...prev,
      ...Object.fromEntries(fields.map((field) => [field, true])),
    }));

  // Props shared by every text input
  const textField = (name: TextFieldName) => ({
    name,
    value: values[name],
    error: visibleError(name),
    onChange: (value: string) =>
      setValues((prev) => ({ ...prev, [name]: value })),
    onBlur: () => touch(name),
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status == "sending") return;
    setSubmitted(true);

    if (!result.success) {
      const firstInvalid = fieldOrder.find((field) => errors[field]);
      if (firstInvalid) document.getElementById(fieldId(firstInvalid))?.focus();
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
      const response = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          ...period,
          delivery,
          items,
          turnstileToken,
        }),
      });
      if (response.status == 403) {
        setStatus("botcheck");
        return;
      }
      if (!response.ok) throw new Error(`Status ${response.status}`);
      clear();
      setValues(emptyValues);
      setTouched({});
      setSubmitted(false);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status == "sent") return <InquirySent />;

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="customer-info-title"
      className="rounded-md border border-line bg-paper p-6 sm:p-8"
    >
      <h2 id="customer-info-title" className="text-h3">
        Uw gegevens
      </h2>

      <div className="mt-6 grid gap-5">
        <TextField
          {...textField("company")}
          label="Bedrijfsnaam"
          autoComplete="organization"
          optional
        />
        <TextField {...textField("name")} label="Naam" autoComplete="name" />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            {...textField("email")}
            label="E-mailadres"
            type="email"
            autoComplete="email"
          />
          <TextField
            {...textField("phone")}
            label="Telefoonnummer"
            type="tel"
            autoComplete="tel"
          />
        </div>
        <TextField
          {...textField("street")}
          label="Straat en huisnummer"
          autoComplete="street-address"
        />
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <TextField
            {...textField("postalCode")}
            label="Postcode"
            autoComplete="postal-code"
          />
          <TextField
            {...textField("city")}
            label="Plaats"
            autoComplete="address-level2"
          />
        </div>

        <PeriodField
          startDate={period.startDate}
          endDate={period.endDate}
          // Show one message for the period: the start date's problem comes first
          error={visibleError("startDate") ?? visibleError("endDate")}
          onChange={(startDate, endDate) => setPeriod({ startDate, endDate })}
          onBlur={() => touch("startDate", "endDate")}
        />

        <DeliveryField
          value={delivery}
          error={visibleError("delivery")}
          onChange={(option) => {
            setDelivery(option);
            touch("delivery");
          }}
        />
      </div>

      <TurnstileWidget key={turnstileKey} onToken={setTurnstileToken} />

      {submitted && loaded && errors.items && (
        <FormAlert>{errors.items}</FormAlert>
      )}
      {status == "error" && (
        <FormAlert>
          Er ging iets mis bij het versturen van uw aanvraag. Uw gegevens zijn
          bewaard; probeer het later opnieuw of neem contact met ons op.
        </FormAlert>
      )}
      {status == "botcheck" && (
        <FormAlert>
          De beveiligingscontrole is nog niet voltooid of mislukt. Wacht tot
          de controle hierboven klaar is en probeer het opnieuw.
        </FormAlert>
      )}

      <Button
        type="submit"
        disabled={status == "sending"}
        className="mt-6 w-full bg-navy py-6 text-lg font-semibold text-paper hover:bg-navy-ink sm:w-auto sm:px-12"
      >
        {status == "sending" ? "Bezig met versturen…" : "Aanvraag versturen"}
      </Button>
    </form>
  );
}
