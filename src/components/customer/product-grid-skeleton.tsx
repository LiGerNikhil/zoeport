import { cn } from "@/lib/utils"

interface ProductGridSkeletonProps {
  className?: string
  count?: number
}

export function ProductGridSkeleton({ className, count = 6 }: ProductGridSkeletonProps) {
  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square w-full rounded-xl bg-muted" />
          <div className="mt-2 space-y-1.5">
            <div className="h-3 w-3/4 rounded bg-muted" />
            <div className="h-3 w-1/3 rounded bg-muted" />
          </div>
          <div className="mt-2 h-8 w-full rounded-lg bg-muted" />
        </div>
      ))}
    </div>
  )
}
