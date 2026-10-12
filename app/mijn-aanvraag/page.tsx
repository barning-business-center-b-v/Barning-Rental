import ProductOrderCard from "../components/aanvraag/product-order-card";
import Summary from "../components/aanvraag/summary";

export default function MijnAanvraag() {
  return (
    <main className="mx-auto max-w-7xl">
      <h1 className="text-h2 pt-16 pb-8">Uw aanvraag</h1>
      <div className="flex justify-between">
        <ProductOrderCard />
        <Summary />
      </div>
    </main>
  );
}
