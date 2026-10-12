"use client";

import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NavLink } from "./nav-link";
import { navLinks } from "./links";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-paper md:hidden"
          />
        }
      >
        <MenuIcon className="size-6" />
        <span className="sr-only">Menu openen</span>
      </SheetTrigger>
      <SheetContent className="border-navy bg-navy text-paper">
        <SheetHeader>
          <SheetTitle className="text-paper">Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col px-4">
          {navLinks.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-3 text-lg"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
