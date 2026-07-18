import { cn } from "@/lib/utils"

interface StockBadgeProps {
  stock: number
  className?: string
}

export function StockBadge({ stock, className }: StockBadgeProps) {
  if (stock === 0) {
    return (
      <span
        className={cn(
          "inline-flex animate-pulse items-center rounded-md bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive",
          className,
        )}
      >
        Out of Stock
      </span>
    )
  }

  if (stock <= 5) {
    return (
      <span
        className={cn(
          "inline-flex animate-pulse items-center rounded-md bg-warning/10 px-1.5 py-0.5 text-[10px] font-semibold text-warning",
          className,
        )}
      >
        Low Stock
      </span>
    )
  }

  return null
}
