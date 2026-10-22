import type { Metadata } from "next";
import { cache } from "react";
import Image from "next/image";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import {
  REFERENTIES_PAGINA_QUERY,
  REFERENTIES_QUERY,
  type Referentie,
  type ReferentiesPagina,
} from "@/sanity/lib/queries";
import CtaBanner from "@/app/components/cta-banner";
import NewWindowHint from "@/app/components/new-window-hint";
import { eyebrow, textLink } from "@/app/components/styles";

// Re-fetch from Sanity at most once per minute, so edits in the Studio show up within ~60s.
export const revalidate = 60;

const fallbackDescription =
  "Ontdek voor welke organisaties en evenementen Barning Rental communicatiemiddelen heeft geleverd.";

// Memoized so generateMetadata and the page share a single Sanity request.
const getPagina = cache(() =>
  client.fetch<ReferentiesPagina>(REFERENTIES_PAGINA_QUERY),
);

export async function generateMetadata(): Promise<Metadata> {
  const pagina = await getPagina();

  return {
    title: "Referenties",
    description: pagina?.seoDescription || fallbackDescription,
    alternates: { canonical: "/referenties" },
  };
}

function Logo({
  logo,
  name,
  sizes,
}: {
  logo: Referentie["logo"];
  name: string;
  sizes: string;
}) {
  return (
    <div className="relative aspect-3/2 w-full overflow-hidden rounded-sm bg-paper">
      {logo?.asset && (
        <Image
          // SVGs are served as-is by Sanity and can't go through the Next image optimizer
          src={urlFor(logo).width(800).fit("max").url()}
          unoptimized={logo.asset.url.endsWith(".svg")}
          alt={logo.alt || `Logo van ${name}`}
          fill
          sizes={sizes}
          className="object-contain p-6"
        />
      )}
    </div>
  );
}

function Featured({ referentie }: { referentie: Referentie }) {
  const { name, logo, longDescription, shortDescription, stats, extraLinks } =
    referentie;
  // Editors separate paragraphs with a blank line
  const paragraphs = (longDescription || shortDescription || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const headingId = `featured-${referentie._id}`;

  return (
    <article
      aria-labelledby={headingId}
      className="grid gap-8 rounded-md border border-line bg-paper p-6 sm:p-10 lg:grid-cols-[1fr_2fr]"
    >
      <div className="w-full max-w-sm">
        <Logo
          logo={logo}
          name={name}
          sizes="(min-width: 1024px) 400px, 100vw"
        />
      </div>
      <div>
        <p className={eyebrow}>
          Uitgelicht
        </p>
        <h2 id={headingId} className="mt-2 text-h4 sm:text-h3">
          {name}
        </h2>
        <div className="mt-4 space-y-4">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {stats && stats.length > 0 && (
          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat._key}
                className="flex flex-col border-l-4 border-purple-deep pl-4"
              >
                <dt className="text-text-soft">{stat.label}</dt>
                {/* order-first shows the number above its label while keeping dt/dd order */}
                <dd className="order-first font-serif text-h3 text-navy">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
          {referentie.url && (
            <li>
              <a
                href={referentie.url}
                target="_blank"
                rel="noopener noreferrer"
                className={textLink}
              >
                Website van {name}
                <NewWindowHint />
              </a>
            </li>
          )}
          {extraLinks
            ?.filter((link) => link.href)
            .map((link) => (
              <li key={link._key}>
                <a
                  href={link.href ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textLink}
                >
                  {link.label || link.href}
                  <NewWindowHint />
                </a>
              </li>
            ))}
        </ul>
      </div>
    </article>
  );
}

function Card({ referentie }: { referentie: Referentie }) {
  const { name, logo, shortDescription } = referentie;
  return (
    <li className="flex flex-col rounded-md border border-line bg-paper p-6">
      <Logo
        logo={logo}
        name={name}
        sizes="(min-width: 1024px) 384px, (min-width: 768px) 50vw, 100vw"
      />
      <h3 className="mt-6 text-h4">{name}</h3>
      {shortDescription && (
        <p className="mt-2 text-text-soft">{shortDescription}</p>
      )}
      {referentie.url && (
        <a
          href={referentie.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-auto self-start pt-6 ${textLink}`}
        >
          Bezoek de website van {name}
          <NewWindowHint />
        </a>
      )}
    </li>
  );
}

export default async function Referenties() {
  const [pagina, referenties] = await Promise.all([
    getPagina(),
    client.fetch<Referentie[] | null>(REFERENTIES_QUERY),
  ]);

  const items = referenties ?? [];
  const featured = items.filter((r) => r.featured);
  const others = items.filter((r) => !r.featured);

  const ctaTitle =
    pagina?.ctaTitle || "Ook uw evenement veilig laten communiceren?";
  const ctaLabel = pagina?.ctaLabel || "Offerte aanvragen";
  const ctaHref = pagina?.ctaHref || "/contact";

  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
      <header className="pt-16 pb-8">
        {pagina?.title && (
          <p className={`mb-2 ${eyebrow}`}>
            Referenties
          </p>
        )}
        <h1 className="text-h2 sm:text-h1">{pagina?.title || "Referenties"}</h1>
        {pagina?.intro && (
          <p className="mt-4 max-w-3xl text-lg text-text-soft">
            {pagina.intro}
          </p>
        )}
      </header>

      {featured.length > 0 && (
        <div className="space-y-8">
          {featured.map((r) => (
            <Featured key={r._id} referentie={r} />
          ))}
        </div>
      )}

      {others.length > 0 && (
        <section aria-labelledby="relaties-heading" className="mt-16">
          <h2 id="relaties-heading" className="text-h4 sm:text-h3">
            {featured.length > 0 ? "Meer trouwe relaties" : "Onze relaties"}
          </h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {others.map((r) => (
              <Card key={r._id} referentie={r} />
            ))}
          </ul>
        </section>
      )}

      <CtaBanner
        headingId="cta-heading"
        title={ctaTitle}
        text={pagina?.ctaText}
        href={ctaHref}
        label={ctaLabel}
        className="mt-16"
      />
    </div>
  );
}
