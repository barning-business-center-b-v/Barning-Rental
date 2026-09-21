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
        "text-lg transition-colors hover:text-foreground",
        active ? "shimmer-color-amber-500" : "shimmer-color-amber-100",
        className,
      )}
    >
      {children}
    </Link>
  );
}
