import NavBar from "./components/navbar/navbar";
import Hero from "./components/hero/hero";
import ClientsComponent from "./components/homepage/clients-section";

export default function Home() {
  return (
    <>
      <NavBar />
      <Hero />
      <ClientsComponent />
      <div>
        <h2 className="m-8 text-h2 md:text-3xl">Wat wij doen</h2>
      </div>
    </>
  );
}
