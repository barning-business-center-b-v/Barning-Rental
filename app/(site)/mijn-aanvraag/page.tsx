import type { Metadata } from "next";

import Link from "next/link";
import ProductOrderCard from "../../components/mijn-aanvraag/product-order-card";
import Summary from "../../components/mijn-aanvraag/summary";
import CustomerInfoForm from "../../components/mijn-aanvraag/customer-info-form";

export const metadata: Metadata = {
  title: "Mijn aanvraag",
  description: "Bekijk en verstuur je aanvraag bij Barning Rental.",
  robots: { index: false, follow: false },
};

// Re-fetch products and prices from Sanity at most once per minute, so the
// summary matches the prices /api/send uses.
export const revalidate = 60;

export default function MijnAanvraag() {
  return (
    <main className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
      <h1 className="text-h2 pt-16 pb-8">Uw aanvraag</h1>
      <div className="flex flex-col gap-8 lg:flex-row lg:gap-16">
        <div className="flex min-w-0 grow flex-col gap-8">
          <ProductOrderCard />
          <CustomerInfoForm />
        </div>
        <Summary />
      </div>
      <p className="mt-12 text-text-soft">
        Vragen over uw aanvraag of liever persoonlijk overleggen?{" "}
        <Link
          href="/contact"
          className="font-semibold text-purple-deep underline underline-offset-4 hover:text-navy"
        >
          Neem contact met ons op
        </Link>
        .
      </p>
    </main>
  );
}
