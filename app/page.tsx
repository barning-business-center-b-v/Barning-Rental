import NavBar from "./components/navbar/navbar";
import Hero from "./components/hero/hero";
import ClientsComponent from "./components/homepage/clients-section";
import InfoCard from "./components/homepage/wat-doen-wij";
import Maatwerk from "./components/homepage/maatwerk";
import ServiceBar from "./components/homepage/service-bar";
import OverBarning from "./components/homepage/over-barning";
import FeaturedProducts from "./components/homepage/featured-products";
import Footer from "./components/footer";

export default function Home() {
  return (
    <>
      <ServiceBar />
      <NavBar />
      <Hero />
      <ClientsComponent />
      <div className="bg-paper py-16">
        <h2 className="mx-auto grid max-w-7xl px-6 text-h2 md:text-3xl my-8">
          Wat wij doen
        </h2>
        <div className="mx-auto max-w-7xl flex justify-between">
          <InfoCard />
        </div>
      </div>
      <Maatwerk />
      <div className="bg-paper">
        <FeaturedProducts />
      </div>
      <OverBarning />
      <Footer />
    </>
  );
}
