import type { Metadata } from "next";
import { company, fullAddress } from "@/lib/company";

import Hero from "../components/hero/hero";
import ClientsComponent from "../components/homepage/clients-section";
import InfoCard from "../components/homepage/wat-doen-wij";
import Maatwerk from "../components/homepage/maatwerk";
import OverBarning from "../components/homepage/over-barning";
import FeaturedProducts from "../components/homepage/featured-products";

export const metadata: Metadata = {
  title: { absolute: "Barning Rental | Portofoons en communicatie huren" },
  description:
    "Barning Rental verhuurt portofoons en communicatiemiddelen voor bedrijven en hulpdiensten.",
  alternates: { canonical: "/" },
};

// Re-fetch the client logos from Sanity at most once per minute.
export const revalidate = 60;

export default function Home() {
  return (
    <>
      <Hero />
      <ClientsComponent />
      <div className="bg-paper py-16">
        <h2 className="mx-auto grid max-w-7xl px-6 text-h2 md:text-3xl my-8">
          Wat wij doen
        </h2>
        <div className="mx-auto max-w-7xl grid md:grid-cols-2">
          <InfoCard />
        </div>
      </div>
      <Maatwerk />
      <div className="bg-paper">
        <FeaturedProducts />
      </div>
      <OverBarning />
    </>
  );
}
