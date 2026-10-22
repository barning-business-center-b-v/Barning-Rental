import type { HTMLInputTypeAttribute } from "react";
import FieldError from "./field-error";
import { inputClass, type TextFieldName } from "./fields";

export default function TextField({
  name,
  label,
  value,
  error,
  onChange,
  onBlur,
  type = "text",
  autoComplete,
  optional = false,
}: {
  name: TextFieldName;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  type?: HTMLInputTypeAttribute;
  autoComplete?: string;
  optional?: boolean;
}) {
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
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        aria-required={!optional}
        className={inputClass}
      />
      <FieldError id={errorId} error={error} />
    </div>
  );
}
