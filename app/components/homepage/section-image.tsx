import Image, { type StaticImageData } from "next/image";

/** Photo next to a text block: full width on phones, half width from md. */
export default function SectionImage({
  src,
  alt,
}: {
  src: StaticImageData;
  alt: string;
}) {
  return (
    <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-2xl bg-navy shadow-lg md:aspect-auto md:min-h-96 md:w-1/2">
      <Image
        className="object-cover"
        src={src}
        alt={alt}
        placeholder="blur"
        fill
        sizes="(min-width: 1280px) 608px, (min-width: 768px) 50vw, 100vw"
      />
    </div>
  );
}
