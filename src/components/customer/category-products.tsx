"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import { EmptyState } from "@/components/ui/empty-state"
import { Package } from "lucide-react"
import { AddToCartButton } from "./add-to-cart-button"
import { StockBadge } from "./stock-badge"
import { ProductGridSkeleton } from "./product-grid-skeleton"
import { formatCurrency, cn } from "@/lib/utils"
import { ProductImage } from "@/components/ui/product-image"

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
  initialSubs,
  initialProducts,
}: CategoryProductsProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [allSubs] = useState(initialSubs)
  const [products, setProducts] = useState(initialProducts)
  const [loading, setLoading] = useState(false)

  const currentSub = allSubs.find((s) => s.slug === activeSlug)

  const fetchProducts = useCallback(async (subSlug: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/products?category=${subSlug}`)
      const data = await res.json()
      setProducts(data)
    } catch {
      /* ignore */
    }
    setLoading(false)
  }, [])

  function selectSub(subSlug: string) {
    setActiveSlug(subSlug)
    fetchProducts(subSlug)
  }

  function showAll() {
    setActiveSlug(null)
    setProducts(initialProducts)
  }

  const desktopRail = allSubs.length > 0 && (
    <aside className="hidden md:flex flex-col gap-0.5 w-20 lg:w-24 shrink-0 sticky top-20 md:h-[calc(100dvh-10rem)] md:overflow-y-auto pt-1">
      <button
        type="button"
        onClick={showAll}
        className={cn(
          "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[10px] font-medium leading-tight transition-all active:scale-95 shrink-0 min-h-[44px] w-full",
          !activeSlug
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-accent",
        )}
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
          className={cn(
            "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[10px] font-medium leading-tight transition-all active:scale-95 shrink-0 min-h-[44px] w-full",
            activeSlug === sub.slug
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent",
          )}
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-current/10 text-xs font-bold">
            {sub.name.charAt(0)}
          </span>
          <span className="text-center line-clamp-2">{sub.name}</span>
        </button>
      ))}
    </aside>
  )

  const mobileStrip = allSubs.length > 0 && (
    <div className="md:hidden -mx-5 px-5 mb-3 overflow-x-auto scrollbar-hide">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={showAll}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all active:scale-95 whitespace-nowrap",
            !activeSlug
              ? "bg-primary text-primary-foreground"
              : "bg-surface-secondary text-muted-foreground",
          )}
        >
          All
        </button>

        {allSubs.map((sub) => (
          <button
            key={sub._id}
            type="button"
            onClick={() => selectSub(sub.slug)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all active:scale-95 whitespace-nowrap",
              activeSlug === sub.slug
                ? "bg-primary text-primary-foreground"
                : "bg-surface-secondary text-muted-foreground",
            )}
          >
            {sub.name}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div>
      {mobileStrip}

      <div className="flex gap-3 md:gap-4">
        {desktopRail}

        <div className="flex-1 min-w-0 pb-4">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={Package}
              title={`No products in ${currentSub?.name ?? "this category"}`}
              description="Check back later for new arrivals"
              compact
            />
          ) : (
            <>
              {activeSlug && (
                <p className="mb-3 text-xs text-muted-foreground md:hidden">
                  Showing {products.length} product{products.length !== 1 ? "s" : ""} in{" "}
                  {currentSub?.name}
                </p>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {products.map((p) => (
                  <Link
                    key={p._id}
                    href={`/products/${p.slug ?? p._id}`}
                    className="group flex h-full flex-col rounded-xl border border-border bg-card p-2 transition-shadow hover:shadow-sm"
                  >
                    <div className="relative mb-2 aspect-square w-full overflow-hidden rounded-lg bg-surface">
                      <ProductImage src={p.images?.[0]} alt={p.name} />
                    </div>

                    <StockBadge stock={p.stock} className="mb-1" />

                    <h3 className="line-clamp-2 text-xs font-medium leading-snug md:text-sm">
                      {p.name}
                    </h3>

                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-sm font-bold md:text-base">
                        {formatCurrency(p.price)}
                      </span>
                      {p.comparePrice && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatCurrency(p.comparePrice)}
                        </span>
                      )}
                    </div>

                    <div onClick={(e) => e.preventDefault()} className="mt-auto pt-2">
                      <AddToCartButton
                        productId={p._id}
                        name={p.name}
                        price={p.price}
                        image={p.images?.[0]}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
