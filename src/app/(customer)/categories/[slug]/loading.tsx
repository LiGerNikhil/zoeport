import { Container } from "@/components/layout/container"

export default function CategoryLoading() {
  return (
    <Container className="py-4 animate-pulse">
      <div className="h-6 w-40 rounded bg-muted mb-4" />
      <div className="flex gap-3">
        {/* Sub-category rail skeleton */}
        <aside className="hidden md:flex flex-col gap-1 w-20 lg:w-24 shrink-0">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-muted" />
          ))}
        </aside>

        {/* Products grid skeleton */}
        <div className="flex-1 grid grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-square w-full rounded-xl bg-muted" />
              <div className="mt-2 space-y-1.5">
                <div className="h-3 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
              <div className="mt-2 h-9 w-full rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </Container>
  )
}
