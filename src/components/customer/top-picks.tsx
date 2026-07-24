import Link from "next/link"
import { formatCurrency } from "@/lib/utils"
import { ProductImage } from "@/components/ui/product-image"

interface ProductData {
  _id: string
  name: string
  slug?: string
  price: number
  comparePrice?: number
  images: string[]
  stock: number
}

interface TopPicksProps {
  products: ProductData[]
}

export function TopPicks({ products }: TopPicksProps) {
  if (products.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-base font-bold text-foreground">Top Picks for You</h2>

      <div className="flex gap-3 overflow-x-auto scrollbar-hide md:overflow-visible">
        {products.map((p) => {
          const hasDiscount = p.comparePrice && p.comparePrice > p.price
          const discountPercent = hasDiscount
            ? Math.round(((p.comparePrice! - p.price) / p.comparePrice!) * 100)
            : 0

          return (
            <Link
              key={p._id}
              href={`/products/${p.slug ?? p._id}`}
              className="w-[130px] shrink-0 rounded-xl border border-border bg-card p-2 transition-shadow hover:shadow-sm md:w-auto md:flex-1"
            >
              <div className="relative mb-2 aspect-square w-full overflow-hidden rounded-lg bg-surface">
                <ProductImage src={p.images?.[0]} alt={p.name} />
                {hasDiscount && (
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground">
                    -{discountPercent}%
                  </span>
                )}
              </div>
              <p className="line-clamp-2 text-[11px] font-medium leading-tight text-foreground">
                {p.name}
              </p>
              <p className="mt-1 text-xs font-bold text-foreground">
                {formatCurrency(p.price)}
              </p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
