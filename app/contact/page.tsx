import type { Metadata } from "next";
import Link from "next/link";
import { company, fullAddress } from "@/lib/company";

const title = "Contact | Barning Rental";
const description =
  "Neem contact op met Barning Rental in Rijnsburg. Bel of mail voor portofoonverhuur, service of communicatie in hulpverleningsvoertuigen.";
const url = `${company.url}/contact`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName: company.name,
    locale: "nl_NL",
    type: "website",
  },
};

const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-deep";
const textLink = `font-semibold text-purple-deep underline underline-offset-4 hover:text-navy ${focusRing}`;

const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${company.name}, ${fullAddress}`,
)}`;

function mapEmbedUrl({ latitude, longitude }: { latitude: number; longitude: number }) {
  const bbox = [longitude - 0.006, latitude - 0.003, longitude + 0.006, latitude + 0.003].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: company.name,
  url: company.url,
  telephone: company.phone.e164,
  email: company.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    postalCode: company.address.postalCode,
    addressLocality: company.address.city,
    addressCountry: company.address.country,
  },
  openingHours: company.openingHours.map(
    (h) => `${h.days.join(",")} ${h.opens}-${h.closes}`,
  ),
  ...(company.geo && {
    geo: {
      "@type": "GeoCoordinates",
      latitude: company.geo.latitude,
      longitude: company.geo.longitude,
    },
  }),
};

export default function Contact() {
  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="pt-16 pb-8">
        <h1 className="text-h2 sm:text-h1">Contact</h1>
        <p className="mt-4 max-w-2xl text-lg text-text-soft">
          Vragen over huur, service of communicatie in voertuigen? Wij helpen u
          graag verder.
        </p>
      </header>

      <section
        aria-labelledby="huren-heading"
        className="rounded-md bg-navy p-6 text-paper sm:p-10"
      >
        <h2 id="huren-heading" className="text-h4 sm:text-h3">
          Materiaal huren voor een evenement?
        </h2>
        <p className="mt-2 max-w-xl text-nav-links">
          Stel uw portofoons en accessoires samen en verstuur uw aanvraag
          online.
        </p>
        <Link
          href="/mijn-aanvraag"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-purple px-6 py-4 text-lg font-semibold text-foreground transition-colors hover:bg-purple-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
        >
          Start uw aanvraag
          <span aria-hidden="true" className="ml-2">
            →
          </span>
        </Link>
      </section>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section
          aria-labelledby="direct-heading"
          className="rounded-md border border-line bg-paper p-6 sm:p-8"
        >
          <h2 id="direct-heading" className="text-h4">
            Direct contact
          </h2>
          <dl className="mt-6 space-y-4">
            <div>
              <dt className="text-label font-semibold uppercase tracking-wide text-text-soft">
                Telefoon
              </dt>
              <dd>
                <a href={company.phone.href} className={`text-lg ${textLink}`}>
                  {company.phone.display}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-label font-semibold uppercase tracking-wide text-text-soft">
                E-mail
              </dt>
              <dd>
                <a
                  href={`mailto:${company.email}`}
                  className={`text-lg break-all ${textLink}`}
                >
                  {company.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-label font-semibold uppercase tracking-wide text-text-soft">
                Openingstijden
              </dt>
              {company.openingHours.map((h) => (
                <dd key={h.label}>
                  {h.label}: {h.opens} – {h.closes}
                </dd>
              ))}
            </div>
            {company.emailResponseTime && (
              <div>
                <dt className="text-label font-semibold uppercase tracking-wide text-text-soft">
                  Reactietijd
                </dt>
                <dd>Wij beantwoorden e-mails {company.emailResponseTime}.</dd>
              </div>
            )}
          </dl>
          <p className="mt-6 border-l-4 border-purple-deep pl-4">
            <strong>Spoed of nog vandaag nodig?</strong> Bel ons direct op{" "}
            <a href={company.phone.href} className={textLink}>
              {company.phone.display}
            </a>
            .
          </p>
        </section>

        <section
          aria-labelledby="voertuigen-heading"
          className="rounded-md border border-line bg-paper p-6 sm:p-8"
        >
          <h2 id="voertuigen-heading" className="text-h4">
            Communicatie in voertuigen
          </h2>
          <p className="mt-6">
            Voor inbouw, onderhoud en service van communicatieapparatuur in
            ambulances, brandweervoertuigen en andere hulpverleningsvoertuigen
            neemt u telefonisch of per e-mail contact met ons op.
          </p>
          <p className="mt-4">
            Storing melden? Bel tijdens kantooruren{" "}
            <a href={company.phone.href} className={textLink}>
              {company.phone.display}
            </a>{" "}
            of mail naar{" "}
            <a href={`mailto:${company.email}`} className={`break-all ${textLink}`}>
              {company.email}
            </a>
            .
          </p>
        </section>
      </div>

      <section aria-labelledby="adres-heading" className="mt-12">
        <h2 id="adres-heading" className="text-h4">
          Adres
        </h2>
        <address className="mt-4 not-italic">
          {company.name}
          <br />
          {company.address.street}
          <br />
          {company.address.postalCode} {company.address.city}
        </address>
        <a
          href={routeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-4 inline-block ${textLink}`}
        >
          Route plannen
          <span className="sr-only"> (opent in een nieuw venster)</span>
        </a>
        {company.geo && (
          <iframe
            title={`Kaart met de locatie van ${company.name}`}
            src={mapEmbedUrl(company.geo)}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="mt-6 h-72 w-full rounded-md border border-line sm:h-96"
          />
        )}
      </section>
    </div>
  );
}
