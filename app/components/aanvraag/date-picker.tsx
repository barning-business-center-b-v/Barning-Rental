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

export default function DatePicker({
  id,
  value,
  min,
  onChange,
  onBlur,
  className,
  ...ariaProps
}: {
  id: string;
  value: string;
  min: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = value ? toDate(value) : undefined;
  const minDate = toDate(min);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur();
      }}
    >
      <PopoverTrigger
        id={id}
        {...ariaProps}
        className={cn(
          "flex items-center justify-between gap-2 text-left",
          !selected && "text-text-soft",
          className,
        )}
      >
        {selected
          ? format(selected, "d MMMM yyyy", { locale: dateFnsNl })
          : "Kies een datum"}
        <CalendarIcon className="size-4 shrink-0 opacity-60" />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={nl}
          selected={selected}
          defaultMonth={selected && selected >= minDate ? selected : minDate}
          startMonth={minDate}
          disabled={[{ before: minDate }, { dayOfWeek: [0, 6] }]}
          onSelect={(date) => {
            if (!date) return;
            onChange(toValue(date));
            setOpen(false);
            onBlur();
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
