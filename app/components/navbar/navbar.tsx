import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NavLink } from "./nav-link";
import { navLinks } from "./links";

export default function NavBar() {
  return (
    <header className="sticky top-0 z-50 w-full bg-navy ">
      <div className="mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/">
          <h1 className="text-paper tracking-tight">Barning Rental</h1>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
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
              href="/contact"
            >
              Mijn aanvraag
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
