"use client";

import { useState } from "react";
import { format } from "date-fns";
import { nl as dateFnsNl } from "date-fns/locale";
import { nl } from "react-day-picker/locale";
import { CalendarIcon } from "lucide-react";
import { cn } from "cn";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// The form stores dates as YYYY-MM-DD strings; the calendar works with Dates
// in local time, so convert without going through UTC.
function toDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toValue(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function label(value: string) {
  return format(toDate(value), "d MMM yyyy", { locale: dateFnsNl });
}

export default function DateRangePicker({
  id,
  startDate,
  endDate,
  min,
  onChange,
  onBlur,
  className,
  ...ariaProps
}: {
  id: string;
  startDate: string;
  endDate: string;
  min: string;
  onChange: (startDate: string, endDate: string) => void;
  onBlur: () => void;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const from = startDate ? toDate(startDate) : undefined;
  const to = endDate ? toDate(endDate) : undefined;
  const minDate = toDate(min);

  function close() {
    setOpen(false);
    onBlur();
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
    >
      <PopoverTrigger
        id={id}
        {...ariaProps}
        className={cn(
          "flex items-center justify-between gap-2 text-left",
          !from && "text-text-soft",
          className,
        )}
      >
        {from
          ? `${label(startDate)} – ${endDate ? label(endDate) : "kies einddatum"}`
          : "Kies begin- en einddatum"}
        <CalendarIcon className="size-4 shrink-0 opacity-60" />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          locale={nl}
          selected={from ? { from, to } : undefined}
          defaultMonth={from && from >= minDate ? from : minDate}
          numberOfMonths={2}
          startMonth={minDate}
          // A rental may span a weekend; only the first and last day can't be one
          disabled={[{ before: minDate }, { dayOfWeek: [0, 6] }]}
          // First click picks the start, second the end. Handled here instead
          // of by react-day-picker, which would treat one click as a full range.
          onSelect={(_, day) => {
            const value = toValue(day);
            if (!startDate || endDate || value < startDate) {
              onChange(value, "");
            } else {
              onChange(startDate, value);
              close();
            }
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
