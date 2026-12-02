import { Card } from "@/components/ui/card";

export default function InfoCard() {
  return (
    <>
      <Card className="rounded-sm m-6 px-8">
        <p className="pt-4 text-purple-deep font-semibold">EVENEMENTEN</p>
        <h3 className="text-2xl lg:text-h3 wrap-break-word">
          Portofoonverhuur
        </h3>
        <p className="text-text-soft">
          Complete portofoonsets voor evenementen, bouwplaatsen en beveiliging.
          Geprogrammeerd, getest en klaar voor gebruik.
        </p>
        <ul className="text-text-soft pb-6">
          <li>- Portofoons, headsets en accessoires</li>
          <li>- Ophalen in Rijnsburg of levering op locatie</li>
        </ul>
      </Card>
    </>
  );
}

/*
      <Card className="rounded-sm m-6 px-8">
        <p className="pt-4 text-purple-deep font-semibold">
          HULPVERLENING & ORGANISATIES
        </p>
        <h3 className="text-2xl lg:text-h3 wrap-break-word">Voertuigcommunicatie</h3>
        <p className="text-text-soft">
          Van advies en inbouw tot onderhoud en beheer van
          communicatieapparatuur in ambulances, brandweervoertuigen en andere
          vloten.
        </p>
        <ul className="text-text-soft pb-6">
          <li>- Inbouw en ombouw van voertuigen</li>
          <li>- Onderhoud, reparatie en storingen</li>
        </ul>
      </Card>
*/
