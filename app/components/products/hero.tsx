import Link from "next/link";
import { Button } from "@base-ui/react";

export default function Hero() {
  return (
    <section>
      <div className="mx-auto grid max-w-7xl items-center gap-12 py-8 md:grid-cols-2 md:gap-16">
        <div className="flex flex-col items-start">
          <p className="text-base font-semibold text-purple-deep">Huren</p>
          <h1 className="mt-4 text-4xl sm:text-h1 tracking-tight md:text-5xl">
            Communicatie voor elk evenement
          </h1>
          <p className="mt-6 max-w-md text-text-soft">
            Van een dorpsfeest op één terrein tot een wielerronde door drie
            provincies. Kies op bereik: lokaal, landelijk, of vul aan met
            accessoires.
          </p>
        </div>
        {/* TODO:
        <div className="relative outline rounded-sm bg-paper p-4">
          <p className="text-base font-bold mb-4">Lokaal of landelijk?</p>
          <p className="text-text-soft mb-4">
            Blijft uw team binnen enkele kilometers van elkaar, dan is lokaal
            genoeg. Verspreid over een groter gebied? Kies landelijk.
          </p>
          <Link
            className="text-base font-semibold text-purple hover:text-purple-deep"
            href="/keuzehulp"
          >
            Of laat de keuzehulp beslissen →
          </Link>
        </div>
*/}
      </div>
    </section>
  );
}
