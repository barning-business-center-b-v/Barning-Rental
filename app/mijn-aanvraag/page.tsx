import ProductOrderCard from "../components/aanvraag/product-order-card";
import Summary from "../components/aanvraag/summary";

export default function MijnAanvraag() {
  return (
    <main className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
      <h1 className="text-h2 pt-16 pb-8">Uw aanvraag</h1>
      <div className="flex flex-col gap-8 lg:flex-row lg:gap-16">
        <ProductOrderCard />
        <Summary />
      </div>
    </main>
  );
}
