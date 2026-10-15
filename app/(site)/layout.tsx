import NavBar from "../components/navbar/navbar";
import ServiceBar from "../components/service-bar";
import Footer from "../components/footer";
import { InquiryProvider } from "@/lib/inquiry-context";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <ServiceBar />
      <header className="sticky top-0 z-50 w-full bg-navy ">
        <NavBar />
      </header>
      <main className="flex-1">
        <InquiryProvider>{children}</InquiryProvider>
      </main>
      <Footer />
    </>
  );
}
