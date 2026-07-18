export function SearchSkeleton() {
  return (
    <div className="space-y-3 px-4 pb-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3">
          <div className="size-14 shrink-0 rounded-xl bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-3/4 rounded bg-muted" />
            <div className="h-3 w-1/4 rounded bg-muted" />
          </div>
          <div className="h-8 w-14 rounded-lg bg-muted" />
        </div>
      ))}
    </div>
  )
}
