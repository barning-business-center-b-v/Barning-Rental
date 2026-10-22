import type { Metadata } from "next";
import Link from "next/link";
import hero from "@/public/Header_Over_Ons.jpg";
import Image from "next/image";
import type { ReactNode } from "react";
import { company } from "@/lib/company";
import NewWindowHint from "@/app/components/new-window-hint";

// purple-deep instead of purple: enough contrast on the light background
const link = "underline text-purple-deep hover:text-navy";

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className={link} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <NewWindowHint />
    </a>
  );
}

export const metadata: Metadata = {
  title: "Over ons",
  description:
    "Leer Barning Rental kennen: onze achtergrond, ervaring en werkwijze in communicatieoplossingen.",
  alternates: { canonical: "/over-ons" },
};

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-8">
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
          preload
        />
      </div>
      <div className="py-8">
        <p className="py-4">
          Barning Rental is onderdeel van{" "}
          <ExternalLink href="https://barningtelecom.nl/">Barning</ExternalLink>
          . Al sinds 1980 verzorgen wij maatwerk op het gebied van
          telecom en communicatieapparatuur. Ons bedrijf is uitgegroeid tot
          specialist in communicatiediensten voor de overheid binnen de
          sectoren openbare orde, veiligheid en crisisbeheersing. Ook mogen
          wij enkele veiligheidsregio&apos;s tot onze opdrachtgevers rekenen. In de
          vele ambulances en brandweerauto&apos;s verzorgen wij het inbouwen en
          onderhoud van een zeer geavanceerd communicatiesysteem.
        </p>
        <p className="py-4">
          Wij hebben ook heel veel ervaring op het gebied van
          communicatieoplossingen bij evenementen. Zo verzorgen wij de gehele
          communicatie bij het{" "}
          <ExternalLink href="https://www.bloemencorso-bollenstreek.nl/">
            Bloemencorso van de Bollenstreek
          </ExternalLink>
          . De rijdende karavaan vol bloemenpracht moet in goede banen geleid
          worden en dankzij de apparatuur en onze centralisten kunnen
          bezoekers én deelnemers ongestoord genieten. Ook bij vele
          sportevenementen als de{" "}
          <ExternalLink href="https://www.nsr.nl">North Sea Regatta</ExternalLink>{" "}
          en de{" "}
          <ExternalLink href="https://www.roundtexel.com">
            Ronde om Texel
          </ExternalLink>
          , de grootste catamaran wedstrijd van de wereld verzorgen wij de
          communicatie. Uiteraard mag de{" "}
          <ExternalLink href="https://marathon.nl/">Leiden Marathon</ExternalLink>{" "}
          ook niet ontbreken in deze{" "}
          <Link className={link} href="/referenties">
            lijst van onze trouwe relaties.
          </Link>
        </p>
        <p className="py-4">
          Naast eenvoud en gebruiksgemak staat ook maatwerk hoog in het
          vaandel bij Barning. Wilt u meer weten over maatwerkoplossingen en
          wat wij voor u kunnen betekenen? Neem dan contact op met ons via{" "}
          <a className={link} href={company.phone.href}>
            {company.phone.display}
          </a>{" "}
          of mail naar{" "}
          <a className={link} href={`mailto:${company.email}`}>
            {company.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
