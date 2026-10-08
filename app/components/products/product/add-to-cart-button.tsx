"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useInquiry } from "@/lib/inquiry-context";

export default function AddToCartButton({ slug }: { slug: string }) {
  const { has, toggle } = useInquiry();
  const added = has(slug);

  return (
    <Button
      onClick={() => {
        toggle(slug);
        console.log("added to cart:", slug);
      }}
      aria-pressed={added}
      className={cn(
        "w-full font-semibold transition-colors",
        added
          ? "bg-paper text-navy border-navy hover:bg-paper"
          : "bg-navy hover:bg-navy-ink",
      )}
    >
      {added ? (
        <>
          <Check className="mr-2 h-4 w-4" />
          Toegevoegd aan aanvraag
        </>
      ) : (
        "Aan aanvraag toevoegen"
      )}
    </Button>
  );
}
