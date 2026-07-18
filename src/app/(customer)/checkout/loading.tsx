export default function CheckoutLoading() {
  return (
    <div className="py-6 px-4 max-w-2xl mx-auto space-y-6 animate-pulse">
      {/* Progress dots */}
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="size-2 rounded-full bg-muted" />
        ))}
      </div>

      {/* Form skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-40 rounded bg-muted" />
        <div className="h-24 rounded-xl bg-muted" />
        <div className="h-24 rounded-xl bg-muted" />
        <div className="h-12 rounded-xl bg-muted" />
      </div>
    </div>
  )
}
