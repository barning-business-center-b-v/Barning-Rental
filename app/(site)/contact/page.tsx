import type { Metadata } from "next";
import { company, fullAddress } from "@/lib/company";
import CtaBanner from "@/app/components/cta-banner";
import NewWindowHint from "@/app/components/new-window-hint";
import { eyebrow, textLink } from "@/app/components/styles";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Neem contact op met Barning Rental voor vragen, advies of een offerte op maat.",
  alternates: { canonical: "/contact" },
};

const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${company.name}, ${fullAddress}`,
)}`;

function mapEmbedUrl({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const bbox = [
    longitude - 0.006,
    latitude - 0.003,
    longitude + 0.006,
    latitude + 0.003,
  ].join(",");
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

      <CtaBanner
        headingId="huren-heading"
        title="Materiaal huren voor een evenement?"
        text="Stel uw portofoons en accessoires samen en verstuur uw aanvraag online."
        href="/huren"
        label="Start uw aanvraag"
      />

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
              <dt className={eyebrow}>
                Telefoon
              </dt>
              <dd>
                <a href={company.phone.href} className={`text-lg ${textLink}`}>
                  {company.phone.display}
                </a>
              </dd>
            </div>
            <div>
              <dt className={eyebrow}>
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
              <dt className={eyebrow}>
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
                <dt className={eyebrow}>
                  Reactietijd
                </dt>
                <dd>Wij beantwoorden e-mails {company.emailResponseTime}.</dd>
              </div>
            )}
          </dl>
          <p className="mt-6 border-l-4 border-purple-deep pl-4">
            <strong>Spoed of nog vandaag nodig?</strong> Bel ons dan in plaats
            van te mailen, zodat wij direct kunnen schakelen.
          </p>
        </section>

        <section aria-labelledby="adres-heading">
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
            <NewWindowHint />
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
    </div>
  );
}
