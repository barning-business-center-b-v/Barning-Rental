import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Veelgestelde vragen",
  description:
    "Antwoorden op veelgestelde vragen over het huren van portofoons en communicatiemiddelen bij Barning Rental.",
  alternates: { canonical: "/veelgestelde-vragen" },
};

export default function FaqPage() {
  return <h1>Veelgestelde Vragen</h1>;
}
