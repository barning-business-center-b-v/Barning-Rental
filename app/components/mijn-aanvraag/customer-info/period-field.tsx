import DateRangePicker from "../date-range-picker";
import { earliestStartDate } from "@/lib/inquiry-schema";
import FieldError from "./field-error";
import { inputClass, PERIOD_ID } from "./fields";

const errorId = `${PERIOD_ID}-error`;

export default function PeriodField({
  startDate,
  endDate,
  error,
  onChange,
  onBlur,
}: {
  startDate: string;
  endDate: string;
  error?: string;
  onChange: (startDate: string, endDate: string) => void;
  onBlur: () => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={PERIOD_ID} className="font-semibold">
        Huurperiode
      </label>
      <DateRangePicker
        id={PERIOD_ID}
        startDate={startDate}
        endDate={endDate}
        min={earliestStartDate()}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        aria-required
        className={inputClass}
      />
      <FieldError id={errorId} error={error} />
    </div>
  );
}
