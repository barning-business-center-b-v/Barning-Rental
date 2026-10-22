"use client";

import { useState, type FormEvent, type HTMLInputTypeAttribute } from "react";
import { Button } from "@/components/ui/button";
import { useInquiry } from "@/lib/inquiry-context";
import TurnstileWidget from "./turnstile-widget";
import DateRangePicker from "./date-range-picker";
import {
  customerInfoSchema,
  fieldErrors,
  earliestStartDate,
  type CustomerInfoField,
} from "@/lib/inquiry-schema";
import { DELIVERY_OPTIONS } from "@/lib/delivery";
import { formatEuro } from "@/lib/price";

// The rental period and delivery live in the inquiry context, so the summary
// can price them
type TextField = Exclude<
  CustomerInfoField,
  "startDate" | "endDate" | "delivery"
>;
type Values = Record<TextField, string>;

const emptyValues: Values = {
  company: "",
  name: "",
  email: "",
  phone: "",
  street: "",
  postalCode: "",
  city: "",
};

// Order in which fields appear, used to focus the first invalid one
const fieldOrder: CustomerInfoField[] = [
  ...(Object.keys(emptyValues) as TextField[]),
  "startDate",
  "endDate",
  "delivery",
];

// Start and end date share one range picker
const PERIOD_ID = "period";
const deliveryId = (option: string) => `delivery-${option}`;
const fieldId = (field: CustomerInfoField) =>
  field == "startDate" || field == "endDate"
    ? PERIOD_ID
    : field == "delivery"
      ? deliveryId(DELIVERY_OPTIONS[0].id)
      : field;

const inputClass =
  "w-full rounded-md border border-line bg-paper px-3 py-2 text-base outline-none focus-visible:border-purple-deep focus-visible:ring-3 focus-visible:ring-purple-deep/25 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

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

  if (status == "sent") {
    return (
      <div
        role="status"
        className="rounded-md border border-navy bg-paper p-6 sm:p-8"
      >
        <h2 className="text-h4">Bedankt voor uw aanvraag!</h2>
        <p className="mt-2 text-text-soft">
          We hebben uw aanvraag goed ontvangen en nemen zo snel mogelijk
          contact met u op.
        </p>
      </div>
    );
  }

  function field(
    name: TextField,
    label: string,
    {
      type = "text",
      autoComplete,
      optional = false,
    }: {
      type?: HTMLInputTypeAttribute;
      autoComplete?: string;
      optional?: boolean;
    } = {},
  ) {
    const error = visibleError(name);
    const errorId = `${name}-error`;
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={name} className="font-semibold">
          {label}
          {optional && (
            <span className="font-normal text-text-soft"> (optioneel)</span>
          )}
        </label>
        <input
          id={name}
          name={name}
          type={type}
          autoComplete={autoComplete}
          value={values[name]}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, [name]: e.target.value }))
          }
          onBlur={() => setTouched((prev) => ({ ...prev, [name]: true }))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-required={!optional}
          className={inputClass}
        />
        {error && (
          <p id={errorId} className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }

  // Show one message for the period: the start date's problem comes first
  const periodError = visibleError("startDate") ?? visibleError("endDate");
  const periodErrorId = `${PERIOD_ID}-error`;
  const deliveryError = visibleError("delivery");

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
        {field("company", "Bedrijfsnaam", {
          autoComplete: "organization",
          optional: true,
        })}
        {field("name", "Naam", { autoComplete: "name" })}
        <div className="grid gap-5 sm:grid-cols-2">
          {field("email", "E-mailadres", {
            type: "email",
            autoComplete: "email",
          })}
          {field("phone", "Telefoonnummer", { type: "tel", autoComplete: "tel" })}
        </div>
        {field("street", "Straat en huisnummer", {
          autoComplete: "street-address",
        })}
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          {field("postalCode", "Postcode", { autoComplete: "postal-code" })}
          {field("city", "Plaats", { autoComplete: "address-level2" })}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={PERIOD_ID} className="font-semibold">
            Huurperiode
          </label>
          <DateRangePicker
            id={PERIOD_ID}
            startDate={period.startDate}
            endDate={period.endDate}
            min={earliestStartDate()}
            onChange={(startDate, endDate) => setPeriod({ startDate, endDate })}
            onBlur={() =>
              setTouched((prev) => ({ ...prev, startDate: true, endDate: true }))
            }
            aria-invalid={periodError ? true : undefined}
            aria-describedby={periodError ? periodErrorId : undefined}
            aria-required
            className={inputClass}
          />
          {periodError && (
            <p id={periodErrorId} className="text-sm text-destructive">
              {periodError}
            </p>
          )}
        </div>

        <fieldset
          role="radiogroup"
          aria-required
          aria-invalid={deliveryError ? true : undefined}
          aria-describedby={deliveryError ? "delivery-error" : undefined}
          className="flex flex-col gap-1.5"
        >
          <legend className="mb-1.5 font-semibold">Levering</legend>
          <div className="grid gap-2">
            {DELIVERY_OPTIONS.map((option) => (
              <label
                key={option.id}
                htmlFor={deliveryId(option.id)}
                className={`flex cursor-pointer items-center gap-3 rounded-md border bg-paper ${deliveryError ? "border-destructive" : "border-line"} px-3 py-2.5 has-checked:border-navy has-checked:ring-1 has-checked:ring-navy has-focus-visible:ring-3 has-focus-visible:ring-purple-deep/25`}
              >
                <input
                  id={deliveryId(option.id)}
                  type="radio"
                  name="delivery"
                  value={option.id}
                  checked={delivery == option.id}
                  onChange={() => {
                    setDelivery(option.id);
                    setTouched((prev) => ({ ...prev, delivery: true }));
                  }}
                  className="size-4 shrink-0 accent-navy"
                />
                <span className="grow">{option.label}</span>
                <span className="shrink-0 tabular-nums">
                  {formatEuro(option.price)}
                </span>
              </label>
            ))}
          </div>
          <p className="text-sm text-text-soft">Prijzen excl. BTW</p>
          {deliveryError && (
            <p id="delivery-error" className="text-sm text-destructive">
              {deliveryError}
            </p>
          )}
        </fieldset>
      </div>

      <TurnstileWidget key={turnstileKey} onToken={setTurnstileToken} />

      {submitted && loaded && errors.items && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {errors.items}
        </p>
      )}
      {status == "error" && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          Er ging iets mis bij het versturen van uw aanvraag. Uw gegevens zijn
          bewaard; probeer het later opnieuw of neem contact met ons op.
        </p>
      )}

      {status == "botcheck" && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          De beveiligingscontrole is nog niet voltooid of mislukt. Wacht tot
          de controle hierboven klaar is en probeer het opnieuw.
        </p>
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
