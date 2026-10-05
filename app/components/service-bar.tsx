import Link from "next/link";

export default function ServiceBar() {
  return (
    <>
      <div className="flex flex-col items-center md:flex-row md:justify-between max-w-8xl px-6 bg-foreground text-background">
        <p>
          Klant van Barning? Storing of service: 070-5142222 | 09:00 - 17:30
        </p>
        <Link href="/contact">Storing melden →</Link>
      </div>
    </>
  );
}
