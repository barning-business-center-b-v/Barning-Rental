import { cn } from "cn";
import { formatEuro } from "@/lib/price";

/** Price excl. BTW, per day by default: large on the product page, small on cards. */
export default function ProductPrice({
  price,
  unit = "1 dag",
  size = "sm",
  className,
}: {
  price: number;
  unit?: string;
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-1 whitespace-nowrap",
        className,
      )}
    >
      <span
        className={
          size == "lg" ? "text-h3 font-medium" : "text-lg font-bold"
        }
      >
        {formatEuro(price)}
      </span>
      <span>/{unit}</span>
      <span className="text-text-soft">excl. BTW</span>
    </div>
  );
}
