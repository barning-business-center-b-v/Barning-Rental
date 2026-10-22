import Link from "next/link";
import { cn } from "cn";

/** Navy call-to-action block with a heading, optional text and one button. */
export default function CtaBanner({
  headingId,
  title,
  text,
  href,
  label,
  className,
}: {
  headingId: string;
  title: string;
  text?: string | null;
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={headingId}
      className={cn("rounded-md bg-navy p-6 text-paper sm:p-10", className)}
    >
      <h2 id={headingId} className="text-h4 sm:text-h3">
        {title}
      </h2>
      {text && <p className="mt-2 max-w-xl text-nav-links">{text}</p>}
      <Link
        href={href}
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-purple px-6 py-4 text-lg font-semibold text-foreground transition-colors hover:bg-purple-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
      >
        {label}
        <span aria-hidden="true" className="ml-2">
          →
        </span>
      </Link>
    </section>
  );
}
