import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NavLink } from "./nav-link";
import { navLinks } from "./links";
import { MobileNav } from "./mobile-nav";

export default function NavBar() {
  return (
    <>
      <div className="mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/">
          <span className="font-serif text-paper tracking-tight whitespace-nowrap">
            Barning Rental
          </span>
        </Link>

        <nav className="hidden items-center gap-4 whitespace-nowrap md:flex lg:gap-6">
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 ">
          <Button className="bg-purple hover:bg-purple-deep p-6">
            <Link
              className="text-lg font-semibold text-foreground"
              href="/mijn-aanvraag"
            >
              Mijn aanvraag
            </Link>
          </Button>
          <MobileNav />
        </div>
      </div>
    </>
  );
}
