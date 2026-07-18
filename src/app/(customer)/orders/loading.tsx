import { Container } from "@/components/layout/container"

export default function OrdersLoading() {
  return (
    <Container className="py-4 space-y-4">
      <div className="space-y-1 animate-pulse">
        <div className="h-6 w-28 bg-muted rounded" />
        <div className="h-4 w-40 bg-muted rounded" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-xl border border-border bg-surface p-4 space-y-2"
          >
            <div className="flex justify-between">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-5 w-20 bg-muted rounded-full" />
            </div>
            <div className="h-3 w-32 bg-muted rounded" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>
    </Container>
  )
}
