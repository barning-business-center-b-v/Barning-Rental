import NavBar from "./components/navbar/navbar";
import Hero from "./components/hero/hero";
import ClientsComponent from "./components/homepage/clients-section";

export default function Home() {
  return (
    <>
      <NavBar />
      <Hero />
      <ClientsComponent />
    </>
  );
}
