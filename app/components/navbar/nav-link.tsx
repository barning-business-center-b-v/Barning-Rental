"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

interface Props {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}
export function NavLink({ href, children, className, onClick }: Props) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        // purple-hover, not purple-deep: enough contrast on the navy bar
        "text-base lg:text-lg transition-colors hover:text-purple-hover",
        active ? "text-purple-hover" : "text-nav-links",
        className,
      )}
    >
      {children}
    </Link>
  );
}
