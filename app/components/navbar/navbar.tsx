import Link from "next/link";
import Image from "next/image";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { NavLink } from "./nav-link";
import { navLinks } from "./links";
import { MobileNav } from "./mobile-nav";

export default function NavBar() {
  return (
    <div className="mx-auto px-4 h-16 flex items-center justify-between">
      <Link href="/" aria-label="Barning – home">
        <Image
          src="/logo-wit.webp"
          alt="Barning"
          width={120}
          height={48}
          priority
        />
      </Link>

      <nav className="hidden items-center gap-4 whitespace-nowrap md:flex lg:gap-6">
        {navLinks.map((link) => (
          <NavLink key={link.href} href={link.href}>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-2 ">
        {/* A link styled as a button; the whole button area is clickable */}
        <Link
          href="/mijn-aanvraag"
          className={cn(
            buttonVariants(),
            "bg-purple p-6 text-lg font-semibold text-foreground hover:bg-purple-hover",
          )}
        >
          Mijn aanvraag
        </Link>
        <MobileNav />
      </div>
    </div>
  );
}
