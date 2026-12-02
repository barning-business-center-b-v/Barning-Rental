import type { Metadata } from "next";
import { pageMetadata, pages } from "@/lib/seo";

import Hero from "../components/hero/hero";
import ClientsComponent from "../components/homepage/clients-section";
import InfoCard from "../components/homepage/wat-doen-wij";
import Maatwerk from "../components/homepage/maatwerk";
import OverBarning from "../components/homepage/over-barning";
import FeaturedProducts from "../components/homepage/featured-products";

export const metadata: Metadata = pageMetadata(pages.home);

// Re-fetch the client logos from Sanity at most once per minute.
export const revalidate = 60;

export default function Home() {
  return (
    <>
      <Hero />
      <ClientsComponent />
      <div className="bg-paper">
        <FeaturedProducts />
      </div>
      <OverBarning />
      <Maatwerk />
    </>
  );
}
