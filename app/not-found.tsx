import type { Metadata } from "next";
import SiteChrome from "./components/site-chrome";
import NotFoundContent from "./components/not-found-content";
import { pageMetadata, pages } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(pages.notFound);

// Unmatched URLs render here, outside the (site) layout, so add the chrome
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
