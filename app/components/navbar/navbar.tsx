import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NavLink } from "./nav-link";
import { navLinks } from "./links";

export default function NavBar() {
  return (
    <header>
      <div>
        <Link href="/">
          <h1 className="text-h1">Barning Rental</h1>
        </Link>

        <nav>
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div>
          <Button>
            <Link href="/contact">Offerte aanvragen</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
