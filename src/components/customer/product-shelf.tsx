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
  slug: string
  products: ProductData[]
}

export function ProductShelf({ title, slug, products }: ProductShelfProps) {
  if (products.length === 0) return null

  return (
    <section>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">{title}</h2>
        <Link
          href={`/categories/${slug}`}
          className="flex min-h-[44px] items-center gap-0.5 text-xs font-medium text-primary active:scale-95 transition-transform"
        >
          View all
          <ChevronRight className="size-3.5" />
        </Link>
      </div>

      {/* Responsive grid: 2 cols mobile, 4 cols md, 6 cols lg */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  )
}
