export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-1">
        <div className="h-7 w-40 rounded bg-muted" />
        <div className="h-4 w-64 rounded bg-muted" />
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-xl border border-border p-4 space-y-2">
            <div className="h-4 w-16 rounded bg-muted" />
            <div className="h-6 w-20 rounded bg-muted" />
            <div className="h-3 w-24 rounded bg-muted" />
          </div>
        ))}
      </div>

      {/* Chart + active orders */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 rounded-xl border border-border p-4 space-y-3">
          <div className="h-5 w-40 rounded bg-muted" />
          <div className="h-48 flex items-end gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex-1 rounded-t-md bg-muted" style={{ height: `${20 + i * 15}%` }} />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border p-4 space-y-3">
          <div className="h-5 w-28 rounded bg-muted" />
          <div className="h-10 w-16 rounded bg-muted" />
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-5 w-full rounded bg-muted" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
