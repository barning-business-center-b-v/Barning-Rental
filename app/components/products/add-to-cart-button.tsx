"use client";

import { Button } from "@/components/ui/button";

export default function AddToCartButton({ slug }: { slug: string }) {
  return (
    <Button
      className={"w-full font-semibold bg-navy"}
      onClick={() => {
        //TODO: deze knop doet nog niks
        console.log("added to cart:", slug);
      }}
    >
      Aan aanvraag toevoegen
    </Button>
  );
}
