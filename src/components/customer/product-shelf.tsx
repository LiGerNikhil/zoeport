import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { ProductCard } from "./product-card"

interface ProductData {
  _id: string
  name: string
  price: number
  comparePrice?: number
  images: string[]
  stock: number
}

interface ProductShelfProps {
  title: string
  slug?: string
  products: ProductData[]
}

export function ProductShelf({ title, slug, products }: ProductShelfProps) {
  if (products.length === 0) return null

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">{title}</h2>
        {slug && (
          <Link
            href={`/categories/${slug}`}
            className="flex min-h-[44px] items-center gap-0.5 text-xs font-medium text-primary active:scale-95 transition-transform"
          >
            See all
            <ChevronRight className="size-3.5" />
          </Link>
        )}
      </div>

      {/* Mobile: horizontal scroll, Desktop: grid */}
      <div className="flex gap-3 overflow-x-auto scrollbar-hide md:overflow-visible lg:gap-4">
        <div className="flex gap-3 md:hidden lg:hidden" style={{ minWidth: "min-content" }}>
          {products.map((product) => (
            <div key={product._id} className="w-[150px] shrink-0">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
        <div className="hidden md:grid md:grid-cols-4 md:gap-4 lg:grid-cols-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
