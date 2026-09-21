import Link from "next/link";
import { Button } from "@base-ui/react";

export default function Hero() {
  return (
    <section>
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:gap-16 md:py-24 lg:px-8">
        <div className="flex flex-col items-start">
          <p className="text-sm font-medium text-purple-deep">
            Bijna 40 jaar specialist in eventcommunicatie
          </p>
          <h1 className="mt-4 text-h1 tracking-tight md:text-5xl">
            Uw partner in tijdelijke communicatie
          </h1>
          <p className="mt-6 max-w-md text-text-soft">
            Binnenkort een evenement? Wij verhuren portofoons, flightcases met
            compleet materiaal en getrainde dispatchers, door heel Nederland —
            klaar voor gebruik zodra u aankomt.
          </p>
          <Button className="mt-8 p-2 bg-navy text-paper rounded-sm">
            <Link href="/aanvraag">Beschikbaarheid aanvragen</Link>
          </Button>
        </div>
        <div className="relative aspect-4/5 w-3/4 h-120 overflow-hidden rounded-2xl bg-navy md:aspect-square lg:aspect-6/7">
          dit is een foto
        </div>
      </div>
    </section>
  );
}
