import Link from "next/link";
import { company } from "@/lib/company";

const weekdays = company.openingHours[0];

export default function ServiceBar() {
  return (
    <div className="flex flex-col items-center text-center md:flex-row md:text-left md:justify-between max-w-8xl px-6 bg-foreground text-background">
      <p>
        Klant van Barning? Storing of service:{" "}
        <a href={company.phone.href}>{company.phone.display}</a> |{" "}
        {weekdays.opens} - {weekdays.closes}
      </p>
      <Link href="/contact">Storing melden →</Link>
    </div>
  );
}
