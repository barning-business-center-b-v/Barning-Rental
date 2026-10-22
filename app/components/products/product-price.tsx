import { cn } from "cn";
import { formatEuro } from "@/lib/price";

/** Day price excl. BTW: large on the product page, small on cards. */
export default function ProductPrice({
  price,
  size = "sm",
  className,
}: {
  price: number;
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex items-end", className)}>
      <span
        className={
          size == "lg" ? "font-serif text-h3 font-medium" : "mt-auto text-lg font-bold"
        }
      >
        {formatEuro(price)}
      </span>
      <span className="mb-1 indent-1">/1 dag</span>
      <span className="mb-1 indent-1 text-text-soft">excl. BTW</span>
    </div>
  );
}
