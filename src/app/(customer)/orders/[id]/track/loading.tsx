import { Container } from "@/components/layout/container"

export default function TrackLoading() {
  return (
    <Container className="py-8 space-y-8 animate-pulse">
      {/* Stepper skeleton */}
      <div className="flex justify-between">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="size-8 rounded-full bg-muted" />
            <div className="h-3 w-12 rounded bg-muted" />
          </div>
        ))}
      </div>

      {/* Status heading */}
      <div className="flex flex-col items-center gap-2">
        <div className="h-6 w-32 rounded bg-muted" />
        <div className="h-4 w-40 rounded bg-muted" />
      </div>

      {/* Delivery card */}
      <div className="h-20 rounded-xl bg-muted" />

      {/* Items */}
      <div className="space-y-3">
        <div className="h-5 w-16 rounded bg-muted" />
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-muted" />
              <div className="flex-1 space-y-1">
                <div className="h-4 w-2/3 rounded bg-muted" />
                <div className="h-3 w-1/4 rounded bg-muted" />
              </div>
              <div className="h-4 w-16 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </Container>
  )
}
