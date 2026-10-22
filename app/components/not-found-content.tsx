import Link from "next/link";
import { company } from "@/lib/company";
import { eyebrow, textLink } from "./styles";

/** Dutch 404 message, shared by app/not-found.tsx and app/(site)/not-found.tsx. */
export default function NotFoundContent() {
  return (
    <div className="mx-auto max-w-7xl px-6 pt-16 pb-24 lg:px-8">
      <p className={eyebrow}>404</p>
      <h1 className="mt-2 text-h2 sm:text-h1">Pagina niet gevonden</h1>
      <p className="mt-4 max-w-2xl text-lg text-text-soft">
        Deze pagina bestaat niet (meer). Misschien is het product niet meer
        beschikbaar of is de link veranderd.
      </p>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <li>
          <Link href="/huren" className={textLink}>
            Bekijk het verhuuraanbod
          </Link>
        </li>
        <li>
          <Link href="/" className={textLink}>
            Naar de homepage
          </Link>
        </li>
        <li>
          <a href={company.phone.href} className={textLink}>
            Bel {company.phone.display}
          </a>
        </li>
      </ul>
    </div>
  );
}
