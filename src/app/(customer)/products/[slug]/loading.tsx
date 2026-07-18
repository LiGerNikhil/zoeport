export default function ProductLoading() {
  return (
    <div className="pb-28 animate-pulse">
      {/* Gallery skeleton */}
      <div className="aspect-square w-full bg-muted" />

      <div className="px-4 space-y-5 pt-5 max-w-7xl mx-auto">
        {/* Info skeleton */}
        <div className="space-y-3">
          <div className="h-7 w-2/3 rounded bg-muted" />
          <div className="h-8 w-24 rounded bg-muted" />
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded bg-muted" />
            <div className="h-3 w-4/5 rounded bg-muted" />
            <div className="h-3 w-3/5 rounded bg-muted" />
          </div>
        </div>

        {/* Related skeleton */}
        <div className="space-y-3">
          <div className="h-5 w-36 rounded bg-muted" />
          <div className="flex gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-40 shrink-0 space-y-2">
                <div className="aspect-square w-full rounded-xl bg-muted" />
                <div className="h-3 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
