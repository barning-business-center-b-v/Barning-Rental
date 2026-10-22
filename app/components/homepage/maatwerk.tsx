import SectionImage from "./section-image";
import MaatwerkImage from "@/public/maatwerk-placeholder.jpeg";

export default function Maatwerk() {
  return (
    <div className="flex flex-col gap-8 md:flex-row md:justify-between md:gap-0 mx-auto max-w-7xl px-6 py-16 lg:px-8">
      <div className="w-auto md:pr-16 lg:pr-32">
        <h2 className="text-3xl sm:text-h2 wrap-break-word pb-8">
          Complexe communicatie vraagt om maatwerk
        </h2>
        <p>
          Barning ondersteunt ook bij complexere communicatievraagstukken door
          het bieden van maatwerk-oplossingen, professionele service en
          begeleiding. Bij grote evenementen ontwikkelen we specifieke
          maatwerk-oplossingen en leiden onze centralisten al het
          communicatieverkeer in goede banen zodat alles zo goed en veilig
          mogelijk verloopt.
        </p>
        <br />
        <p>
          Onze getrainde centralisten zijn hét visitekaartje van ons bedrijf
          en voor onze klanten dé reden dat ze keer op keer bij ons
          terugkomen. Wilt u meer weten over maatwerkoplossingen neem dan
          contact op met ons via 070-5142222 of gebruik het formulier op onze
          contactpagina.
        </p>
      </div>
      <SectionImage src={MaatwerkImage} alt="communicatiemedewerker" />
    </div>
  );
}
