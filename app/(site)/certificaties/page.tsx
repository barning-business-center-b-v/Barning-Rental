import type { Metadata } from "next";
import Link from "next/link";
import hero from "@/public/Header_Over_Ons.jpg";
import Image from "next/image";
import type { ReactNode } from "react";
import { company } from "@/lib/company";
import { pageMetadata, pages } from "@/lib/seo";
import NewWindowHint from "@/app/components/new-window-hint";

// purple-deep instead of purple: enough contrast on the light background
const link = "underline text-purple-deep hover:text-navy";

export default function Iso_9001() {
  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-8 pb-16">
      <h1 className="text-navy text-h1 pt-16">Certificaties</h1>
      <div className="">
        <p className="py-4">
          Op deze pagina vindt u alle informatie over onze certificaties.
        </p>
        <ul className="flex flex-col items-start gap-4">
          <li>
            <Link href="/certificaties/iso-9001">ISO 9001</Link>
          </li>
          <li>
            <Link href="/certificaties/iso-14001">ISO 14001</Link>
          </li>
          <li>
            <Link href="/certificaties/iso-27001">ISO 27001</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
