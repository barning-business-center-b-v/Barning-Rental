"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useInquiry } from "@/lib/inquiry-context";

export default function AddToCartButton({
  slug,
  compact = false,
}: {
  slug: string;
  // Use a shorter label on phones, for narrow product cards.
  compact?: boolean;
}) {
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
          Toegevoegd
          <span className={cn(compact && "hidden sm:inline")}>
            &nbsp;aan aanvraag
          </span>
        </>
      ) : (
        <>
          {compact && <span className="sm:hidden">Toevoegen</span>}
          <span className={cn(compact && "hidden sm:inline")}>
            Aan aanvraag toevoegen
          </span>
        </>
      )}
    </Button>
  );
}
