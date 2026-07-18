import { Container } from "@/components/layout/container"

export default function CustomerLoading() {
  return (
    <Container className="py-4 space-y-6 animate-pulse">
      {/* Banner skeleton */}
      <div className="h-40 sm:h-48 rounded-2xl bg-muted" />

      {/* Category chips skeleton */}
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 w-24 rounded-full bg-muted" />
        ))}
      </div>

      {/* Product shelves skeleton */}
      {[1, 2, 3].map((s) => (
        <div key={s} className="space-y-3">
          <div className="h-5 w-32 rounded bg-muted" />
          <div className="flex gap-3">
            {[1, 2, 3].map((c) => (
              <div key={c} className="w-40 shrink-0 space-y-2">
                <div className="aspect-square w-full rounded-xl bg-muted" />
                <div className="h-3 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
                <div className="h-9 w-full rounded-lg bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </Container>
  )
}
