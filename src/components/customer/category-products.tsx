"use client"

import { useState, useEffect, useCallback } from "react"
import { EmptyState } from "@/components/ui/empty-state"
import { Package } from "lucide-react"
import { AddToCartButton } from "./add-to-cart-button"
import { StockBadge } from "./stock-badge"
import { ProductGridSkeleton } from "./product-grid-skeleton"
import { formatCurrency } from "@/lib/utils"

interface SubCategory {
  _id: string
  name: string
  slug: string
  image?: string | null
}

interface Product {
  _id: string
  name: string
  slug: string
  price: number
  comparePrice?: number | null
  images: string[]
  stock: number
}

interface CategoryProductsProps {
  slug: string
  initialSubs: SubCategory[]
  initialProducts: Product[]
}

export function CategoryProducts({
  slug,
  initialSubs,
  initialProducts,
}: CategoryProductsProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [allSubs] = useState(initialSubs)
  const [products, setProducts] = useState(initialProducts)
  const [loading, setLoading] = useState(false)

  const currentSub = allSubs.find((s) => s.slug === activeSlug)

  const fetchProducts = useCallback(
    async (subSlug: string) => {
      setLoading(true)
      try {
        const res = await fetch(`/api/products?category=${subSlug}`)
        const data = await res.json()
        setProducts(data)
      } catch {
        /* ignore */
      }
      setLoading(false)
    },
    [],
  )

  function selectSub(subSlug: string) {
    setActiveSlug(subSlug)
    fetchProducts(subSlug)
  }

  /* ── Sub-category rail ── */
  const rail = (
    <aside className="sticky top-0 flex md:flex-col overflow-x-auto md:overflow-y-auto md:h-[calc(100dvh-8rem)] gap-1 md:gap-0.5 md:w-20 lg:w-24 shrink-0 bg-background z-10 py-1 md:py-0 md:pt-2 safe-padding-x">
      {/* "All" item */}
      <button
        type="button"
        onClick={() => {
          setActiveSlug(null)
          setProducts(initialProducts)
        }}
        className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[10px] font-medium leading-tight transition-all active:scale-95 shrink-0 min-w-[44px] min-h-[44px] md:w-full ${
          !activeSlug
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-accent"
        }`}
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-current/10 text-xs font-bold">
          All
        </span>
        <span className="text-center line-clamp-2">All</span>
      </button>

      {allSubs.map((sub) => (
        <button
          key={sub._id}
          type="button"
          onClick={() => selectSub(sub.slug)}
          className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[10px] font-medium leading-tight transition-all active:scale-95 shrink-0 min-w-[44px] min-h-[44px] md:w-full ${
            activeSlug === sub.slug
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent"
          }`}
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-current/10 text-xs font-bold">
            {sub.name.charAt(0)}
          </span>
          <span className="text-center line-clamp-2">{sub.name}</span>
        </button>
      ))}
    </aside>
  )

  return (
    <div className="flex gap-3 md:gap-4">
      {allSubs.length > 0 && rail}

      {/* Product area */}
      <div className="flex-1 min-w-0 pb-4">
        {loading ? (
          <ProductGridSkeleton />
        ) :           products.length === 0 ? (
          <EmptyState
            icon={Package}
            title={`No products in ${currentSub?.name ?? "this category"}`}
            description="Check back later for new arrivals"
            compact
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {products.map((p) => (
              <div key={p._id}>
                <div className="relative mb-2 aspect-square w-full overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-2xl font-bold text-primary/20">
                  {p.name.charAt(0)}
                </div>

                <StockBadge stock={p.stock} className="mb-1" />

                <h3 className="line-clamp-2 text-xs font-medium leading-snug">
                  {p.name}
                </h3>

                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-sm font-bold">
                    {formatCurrency(p.price)}
                  </span>
                  {p.comparePrice && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatCurrency(p.comparePrice)}
                    </span>
                  )}
                </div>

                <AddToCartButton
                  productId={p._id}
                  name={p.name}
                  price={p.price}
                  image={p.images?.[0]}
                  className="mt-2"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
