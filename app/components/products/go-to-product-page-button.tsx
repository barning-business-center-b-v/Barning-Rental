"use client";

import { Button } from "@/components/ui/button";

export default function GoToProductPageButton({ slug }: { slug: string }) {
  return (
    <Button
      className={"w-full"}
      onClick={() => {
        //TODO: deze knop doet nog niks
        console.log("added to cart:", slug);
      }}
    >
      Meer Details
    </Button>
  );
}
