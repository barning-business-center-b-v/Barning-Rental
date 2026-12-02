import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { company } from "@/lib/company";
import { openGraphDefaults, siteDescription, siteTitle } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";

const klavika = localFont({
  src: [
    {
      path: "../fonts/KlavikaRegular Plain.otf",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-klavika",
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Lets pages use relative URLs (e.g. canonical: "/contact").
  metadataBase: new URL(company.url),
  title: siteTitle,
  description: siteDescription,
  openGraph: openGraphDefaults,
  twitter: { card: "summary_large_image" },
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
