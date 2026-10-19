import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { company } from "@/lib/company";
import { Analytics } from "@vercel/analytics/next";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});
const inter = Inter({
  variable: "--font--inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Lets pages use relative URLs (e.g. canonical: "/contact").
  metadataBase: new URL(company.url),
  title: {
    default: "Barning Rental | Portofoons huren",
    template: "%s | Barning Rental",
  },
  description: "Uw partner in tijdelijke communicatie",
  openGraph: {
    siteName: company.name,
    locale: "nl_NL",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="nl"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col" suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
