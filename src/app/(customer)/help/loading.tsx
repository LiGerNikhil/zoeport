import { Container } from "@/components/layout/container"

export default function HelpLoading() {
  return (
    <Container className="py-4 space-y-6">
      <div className="space-y-1 animate-pulse">
        <div className="h-6 w-36 bg-muted rounded" />
        <div className="h-4 w-52 bg-muted rounded" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-full bg-muted" />
              <div className="h-4 flex-1 bg-muted rounded" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  )
}
