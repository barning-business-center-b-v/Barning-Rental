import Link from "next/link";

export default function OverBarning() {
  return (
    <>
      <div className="flex justify-between mx-auto max-w-7xl py-16">
        <div className="w-7xl overflow-hidden rounded-2xl bg-navy"></div>
        <div className="w-auto pl-32">
          <h2 className="text-h2 pb-8">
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
