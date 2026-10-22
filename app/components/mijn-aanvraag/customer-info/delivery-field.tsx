import { DELIVERY_OPTIONS } from "@/lib/delivery";
import { formatEuro } from "@/lib/price";
import FieldError from "./field-error";
import { deliveryId } from "./fields";

const errorId = "delivery-error";

export default function DeliveryField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (delivery: string) => void;
}) {
  return (
    <fieldset
      role="radiogroup"
      aria-required
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      className="flex flex-col gap-1.5"
    >
      <legend className="mb-1.5 font-semibold">Levering</legend>
      <div className="grid gap-2">
        {DELIVERY_OPTIONS.map((option) => (
          <label
            key={option.id}
            htmlFor={deliveryId(option.id)}
            className={`flex cursor-pointer items-center gap-3 rounded-md border bg-paper ${error ? "border-destructive" : "border-line"} px-3 py-2.5 has-checked:border-navy has-checked:ring-1 has-checked:ring-navy has-focus-visible:ring-3 has-focus-visible:ring-purple-deep/25`}
          >
            <input
              id={deliveryId(option.id)}
              type="radio"
              name="delivery"
              value={option.id}
              checked={value == option.id}
              onChange={() => onChange(option.id)}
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
      <FieldError id={errorId} error={error} />
    </fieldset>
  );
}
