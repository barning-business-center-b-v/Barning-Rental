import Link from "next/link";
import Image from "next/image";
import { company } from "@/lib/company";
import NewWindowHint from "./new-window-hint";

const linkClass =
  "underline-offset-4 hover:underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";

export default function Footer() {
  return (
    <footer className="bg-navy text-paper py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <Link href="/" aria-label="Barning – home">
          <Image
            src="/logo-wit.webp"
            alt="Barning"
            width={120}
            height={48}
            priority
          />
        </Link>
      </div>
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div>
          <address className="my-4 not-italic">
            <p>{company.address.street}</p>
            <p>
              {company.address.postalCode} {company.address.city}
            </p>
          </address>
          <div>
            <div className="flex gap-1">
              <p className="font-bold">T: </p>
              <a className={linkClass} href={company.phone.href}>
                {company.phone.display}
              </a>
            </div>
            <div className="flex gap-1">
              <p className="font-bold">E: </p>
              <a className={linkClass} href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </div>
            <div className="flex gap-1">
              <p className="font-bold">KVK: </p>
              <p>{company.kvk}</p>
            </div>
            <div className="flex gap-1">
              <p className="font-bold">BTW: </p>
              <p>{company.btw}</p>
            </div>
            <div className="flex gap-1">
              <p className="font-bold">Bank: </p>
              <p>{company.iban}</p>
            </div>
          </div>
          <Link
            className={`mt-4 inline-block font-semibold ${linkClass}`}
            href="/contact"
          >
            Contact opnemen
          </Link>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            <a
              className={linkClass}
              href={company.privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacyverklaring
              <NewWindowHint />
            </a>
            <Link className="px-16" href="/certificaties">
              Certificaties
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
