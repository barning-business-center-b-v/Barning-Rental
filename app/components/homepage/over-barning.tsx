import type { Metadata } from "next";
import { company } from "@/lib/company";
import Link from "next/link";
import Image from "next/image";
import SectionImage from "@/public/verhuuroplossingen_foto.jpg";

const title = "Over ons | Barning Rental";
const description =
  "Neem contact op met Barning Rental in Rijnsburg. Bel of mail voor portofoonverhuur, service of communicatie in hulpverleningsvoertuigen.";
const url = `${company.url}/contact`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
};

export default function OverBarning() {
  return (
    <>
      <div className="flex flex-col gap-8 md:flex-row md:justify-between md:gap-0 mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-2xl bg-navy shadow-lg md:aspect-auto md:min-h-96 md:w-1/2">
          <Image
            className="object-cover"
            src={SectionImage}
            alt="verhuuroplossingen"
            placeholder="blur"
            fill
            sizes="(min-width: 1280px) 608px, (min-width: 768px) 50vw, 100vw"
          />
        </div>
        <div className="w-auto md:pl-16 lg:pl-32">
          <h2 className="text-3xl sm:text-h2 wrap-break-word pb-8">
            Verhuuroplossingen voor betrouwbare communicatie.
          </h2>
          <p>
            Barning Rental is al bijna 40 jaar gespecialiseerd in de verhuur van
            moderne communicatieapparatuur. Wij verhuren onze portofoons onder
            andere aan evenementen in Leiden, Katwijk, Noordwijk, Oegstgeest,
            Den Haag en in het merendeel van Zuid-Holland. Levering kan
            uiteraard in heel Nederland!
          </p>
          <br />
          <Link
            className="text-purple text-decoration-line: underline hover:text-purple-deep"
            href="/over-ons"
          >
            Ontdek meer over Barning Rental
          </Link>
        </div>
      </div>
    </>
  );
}
