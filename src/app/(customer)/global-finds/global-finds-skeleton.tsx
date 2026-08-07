import { Container } from "@/components/layout/container"

export function GlobalFindsPageSkeleton() {
  return (
    <Container className="py-6">
      <div className="mb-6 rounded-2xl bg-primary-100/60 h-40 animate-pulse" />
      <div className="mb-5 flex gap-3">
        <div className="h-11 flex-1 rounded-full bg-primary-100/60 animate-pulse" />
        <div className="h-11 w-40 rounded-full bg-primary-100/60 animate-pulse" />
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-8 w-24 rounded-full bg-primary-100/60 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 md:gap-4">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-border bg-white p-3 shadow-sm">
            <div className="aspect-square w-full rounded-xl bg-primary-100/60 animate-pulse" />
            <div className="mt-2 h-4 w-3/4 bg-primary-100/60 rounded animate-pulse" />
            <div className="mt-1 h-3 w-1/2 bg-primary-100/60 rounded animate-pulse" />
            <div className="mt-3 h-10 w-full rounded-full bg-primary-100/60 animate-pulse" />
          </div>
        ))}
      </div>
    </Container>
  )
}