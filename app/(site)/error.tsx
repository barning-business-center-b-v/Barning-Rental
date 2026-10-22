"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { company } from "@/lib/company";
import { eyebrow, textLink } from "../components/styles";

// Shown when a site page fails to render, e.g. when Sanity can't be reached.
// The navbar and footer stay, since they come from the (site) layout.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Browser console only; the server-side error is in the Vercel logs
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-16 pb-24 lg:px-8">
      <p className={eyebrow}>Foutmelding</p>
      <h1 className="mt-2 text-h2 sm:text-h1">Er ging iets mis</h1>
      <p className="mt-4 max-w-2xl text-lg text-text-soft">
        Deze pagina kon niet worden geladen. Probeer het opnieuw, of neem
        contact met ons op via{" "}
        <a href={company.phone.href} className={textLink}>
          {company.phone.display}
        </a>{" "}
        of{" "}
        <a href={`mailto:${company.email}`} className={textLink}>
          {company.email}
        </a>
        .
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 rounded-lg bg-navy px-6 py-4 text-lg font-semibold text-paper transition-colors hover:bg-navy-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-deep"
      >
        Opnieuw proberen
      </button>
    </div>
  );
}
