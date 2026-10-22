import Image from "next/image";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import {
  REFERENTIE_LOGOS_QUERY,
  type ReferentieLogoItem,
} from "@/sanity/lib/queries";

export default async function ClientsComponent() {
  const referenties =
    (await client.fetch<ReferentieLogoItem[] | null>(REFERENTIE_LOGOS_QUERY)) ??
    [];

  if (referenties.length === 0) return null;

  return (
    <>
      <div className="h-px w-full bg-line"></div>
      <div className="p-8">
        <h2 className="mx-auto max-w-7xl mb-8 px-6">
          Wij werken voor onder meer
        </h2>
        <ul className="mx-auto max-w-7xl flex flex-wrap justify-center gap-4 xl:justify-between px-6">
          {referenties.map(({ _id, name, logo }) => (
            <li key={_id} className="relative h-16 w-48">
              {logo?.asset && (
                <Image
                  // SVGs are served as-is by Sanity and can't go through the Next image optimizer
                  src={urlFor(logo).width(400).fit("max").url()}
                  unoptimized={logo.asset.url.endsWith(".svg")}
                  alt={logo.alt || `Logo van ${name}`}
                  fill
                  sizes="192px"
                  className="object-contain"
                />
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
