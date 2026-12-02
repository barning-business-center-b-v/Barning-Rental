import Link from "next/link";
import Image from "next/image";
import HeroBanner from "@/public/home-banner.webp";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src={HeroBanner}
        alt=""
        fill
        placeholder="blur"
        fetchPriority="high"
        loading="eager"
        sizes="(min-width: 768px) max(100vw, 2400px), 1200px"
        className="-z-20 object-cover object-center md:object-[35%_50%] lg:object-[37%_50%] xl:object-[22%_50%] min-[1800px]:object-left"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-background/80 md:bg-transparent md:bg-linear-to-r md:from-background md:via-background/80 md:via-40% md:to-transparent md:to-70%"
      />
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24 lg:px-8">
        <div className="flex flex-col items-start md:max-w-sm lg:max-w-md">
          <p className="text-sm font-medium text-purple-deep">
            SINDS 1980 · RIJNSBURG
          </p>
          <h1 className="mt-4 text-4xl sm:text-h1 tracking-tight md:text-5xl">
            Uw partner in tijdelijke communicatie
          </h1>
          <p className="mt-6 max-w-md text-foreground">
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
      </div>
    </section>
  );
}
