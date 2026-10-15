import type { Metadata } from "next";
import { company } from "@/lib/company";
import Link from "next/link";
import hero from "@/public/Header_Over_Ons.jpg";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Over ons",
  description:
    "Leer Barning Rental kennen: onze achtergrond, ervaring en werkwijze in communicatieoplossingen.",
  alternates: { canonical: "/over-ons" },
};

export default function About() {
  return (
    <>
      <main className="mx-auto max-w-7xl px-6 lg:px-8">
        <h1 className="text-h1 py-16">Over Ons</h1>
        {
          // De foto heeft een witte rand met afgeronde hoeken in het bestand
          // zelf; die wordt hier weggesneden zodat alleen de foto zichtbaar is.
        }
        <div className="relative aspect-1858/550 overflow-hidden rounded-[3%/10%] bg-navy shadow-lg">
          <Image
            className="absolute max-w-none"
            style={{
              width: "103.34%",
              height: "auto",
              left: "-1.67%",
              top: "-4.55%",
            }}
            src={hero}
            alt="Barning kantoorgebouw"
            placeholder="blur"
            sizes="(min-width: 1280px) 1300px, 105vw"
            priority
          />
        </div>
        <div className="py-8">
          <p className="py-4">
            Barning Rental is onderdeel van{" "}
            <a
              className="underline text-purple"
              href="http://www.barningtelecom.nl"
              target="_blank"
            >
              Barning
            </a>
            . Al meer dan dertig jaar verzorgen wij maatwerk op het gebied van
            telecom en communicatieapparatuur. Ons bedrijf is uitgegroeid tot
            specialist in communicatiediensten voor de overheid binnen de
            sectoren openbare orde, veiligheid en crisisbeheersing. Ook mogen
            wij enkele veiligheidsregio's tot onze opdrachtgevers rekenen. In de
            vele ambulances en brandweerauto's verzorgen wij het inbouwen en
            onderhoud van een zeer geavanceerd communicatiesysteem.
          </p>
          <p className="py-4">
            Wij hebben ook heel veel ervaring op het gebied van
            communicatieoplossingen bij evenementen. Zo verzorgen wij de gehele
            communicatie bij het{" "}
            <a
              className="underline text-purple"
              href="http://www.bloemencorso-bollenstreek.nl/"
              target="_blank"
            >
              Bloemencorso van de Bollenstreek
            </a>
            . De rijdende karavaan vol bloemenpracht moet in goede banen geleid
            worden en dankzij de apparatuur en onze centralisten kunnen
            bezoekers én deelnemers ongestoord genieten. Ook bij vele
            sportevenementen als de{" "}
            <a
              className="underline text-purple"
              href="http://www.nsr.nl"
              target="_blank"
            >
              North Sea Regatta
            </a>{" "}
            en de{" "}
            <a
              className="underline text-purple"
              href="http://www.roundtexel.com"
              target="_blank"
            >
              Ronde om Texel
            </a>
            , de grootste catamaran wedstrijd van de wereld verzorgen wij de
            communicatie. Uiteraard mag de{" "}
            <a
              className="underline text-purple"
              href="https://marathon.nl/"
              target="_blank"
            >
              Leiden Marathon
            </a>{" "}
            ook niet ontbreken in deze{" "}
            <Link
              className="underline text-purple"
              href={"referenties"}
              target="_blank"
            >
              lijst van onze trouwe relaties.
            </Link>
          </p>
          <p className="py-4">
            Naast eenvoud en gebruiksgemak staat ook maatwerk hoog in het
            vaandel bij Barning. Wilt u meer weten over maatwerkoplossingen en
            wat wij voor u kunnen betekenen? Neem dan contact op met ons via{" "}
            <a className="underline text-purple" href="tel:070-5142222">
              070-5142222{" "}
            </a>
            of gebruik het formulier op onze{" "}
            <Link
              className="underline text-purple"
              href={"contact"}
              target="_blank"
            >
              contactpagina.
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
