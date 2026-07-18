import { Container } from "@/components/layout/container"

export default function CategoriesLoading() {
  return (
    <Container className="py-4 space-y-4">
      <div className="space-y-1 animate-pulse">
        <div className="h-6 w-32 bg-muted rounded" />
        <div className="h-4 w-48 bg-muted rounded" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4 animate-pulse"
          >
            <div className="size-12 rounded-xl bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 bg-muted rounded" />
              <div className="h-3 w-2/3 bg-muted rounded" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  )
}
