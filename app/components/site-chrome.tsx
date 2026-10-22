import type { ReactNode } from "react";
import NavBar from "./navbar/navbar";
import ServiceBar from "./service-bar";
import Footer from "./footer";
import { InquiryProvider } from "@/lib/inquiry-context";

/**
 * Service bar, header, main and footer around every site page. Used by the
 * (site) layout and by app/not-found.tsx, which renders outside that layout.
 */
export default function SiteChrome({ children }: { children: ReactNode }) {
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
