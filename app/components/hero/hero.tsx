import Link from "next/link";
import Image from "next/image";
import HeroImage from "@/public/barning_office.jpg";

export default function Hero() {
  return (
    <section>
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:gap-16 md:py-24 lg:px-8">
        <div className="flex flex-col items-start">
          <p className="text-sm font-medium text-purple-deep">
            SINDS 1980 · RIJNSBURG
          </p>
          <h1 className="mt-4 text-4xl sm:text-h1 tracking-tight md:text-5xl">
            Uw partner in tijdelijke communicatie
          </h1>
          <p className="mt-6 max-w-md text-text-soft">
            Binnenkort een evenement? Wij verhuren portofoons, flightcases met
            compleet materiaal en getrainde dispatchers, door heel Nederland —
            klaar voor gebruik zodra u aankomt.
          </p>
          <Link
            href="/huren"
            className="mt-8 rounded-sm bg-navy p-2 text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-deep"
          >
            Beschikbaarheid aanvragen
          </Link>
        </div>
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl bg-navy shadow-xl ring-1 ring-navy/10 md:aspect-4/5 md:max-w-md md:justify-self-end">
          <Image
            src={HeroImage}
            alt="Barning kantoorgebouw"
            fill
            placeholder="blur"
            fetchPriority="high"
            loading="eager"
            sizes="(min-width: 768px) 28rem, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
