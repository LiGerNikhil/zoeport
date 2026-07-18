"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Heart, ShoppingBag, Trash2, ChevronRight, ArrowLeft } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { useWishlist } from "@/lib/wishlist-context"
import { Container } from "@/components/layout/container"
import { AddToCartButton } from "@/components/customer/add-to-cart-button"

interface WishlistItem {
  _id: string
  name: string
  slug: string
  price: number
  comparePrice?: number | null
  images: string[]
  stock: number
}

export function WishlistPageClient() {
  const { wishlistIds, toggle, loading } = useWishlist()
  const [items, setItems] = useState<WishlistItem[]>([])
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    async function load() {
      setFetching(true)
      try {
        const res = await fetch("/api/wishlist")
        if (res.ok) {
          const data = await res.json()
          setItems(data.items ?? [])
        }
      } catch { /* silent */ }
      finally { setFetching(false) }
    }
    load()
  }, [wishlistIds.size])

  const isEmpty = !fetching && items.length === 0

  return (
    <div className="min-h-dvh bg-surface-secondary">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border">
        <Container>
          <div className="flex items-center gap-3 py-3">
            <Link
              href="/"
              className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform text-muted-foreground"
            >
              <ArrowLeft className="size-5" />
            </Link>
            <div className="flex-1">
              <h1 className="text-base font-bold">My Wishlist</h1>
              {!fetching && (
                <p className="text-xs text-muted-foreground">
                  {items.length} item{items.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
            {items.length > 0 && (
              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary active:scale-95 transition-transform min-h-[44px]"
              >
                <ShoppingBag className="size-3.5" />
                Shop
              </Link>
            )}
          </div>
        </Container>
      </div>

      <Container className="py-4">
        {fetching ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-4 animate-pulse"
              >
                <div className="size-20 shrink-0 rounded-xl bg-surface-secondary" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-surface-secondary" />
                  <div className="h-3 w-1/3 rounded bg-surface-secondary" />
                  <div className="h-9 w-28 rounded-xl bg-surface-secondary mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex size-20 items-center justify-center rounded-full bg-primary/10 mb-5">
              <Heart className="size-8 text-primary/40" />
            </div>
            <h2 className="text-lg font-bold">Your wishlist is empty</h2>
            <p className="mt-1.5 text-sm text-muted-foreground max-w-xs">
              Save your favorite items here and come back to them anytime.
            </p>
            <Link
              href="/"
              className="mt-6 flex h-12 items-center gap-2 rounded-xl bg-primary px-8 text-sm font-semibold text-primary-foreground active:scale-95 transition-transform shadow-sm"
            >
              <ShoppingBag className="size-4" />
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((product) => {
              const hasDiscount = product.comparePrice && product.comparePrice > product.price
              const discountPercent = hasDiscount
                ? Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)
                : 0

              return (
                <div
                  key={product._id}
                  className="relative flex gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm"
                >
                  <Link
                    href={`/products/${product.slug ?? product._id}`}
                    className="size-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center"
                  >
                    <span className="text-2xl font-bold text-primary/20">
                      {product.name.charAt(0)}
                    </span>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${product.slug ?? product._id}`}
                      className="text-sm font-semibold line-clamp-2 hover:text-primary transition-colors"
                    >
                      {product.name}
                    </Link>

                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-base font-bold">
                        {formatCurrency(product.price)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatCurrency(product.comparePrice!)}
                        </span>
                      )}
                      {hasDiscount && (
                        <span className="text-[10px] font-semibold text-destructive">
                          -{discountPercent}%
                        </span>
                      )}
                    </div>

                    {product.stock <= 5 && product.stock > 0 && (
                      <p className="mt-0.5 text-[10px] text-destructive">
                        Only {product.stock} left
                      </p>
                    )}

                    <div className="mt-2 flex items-center gap-2">
                      <AddToCartButton
                        productId={product._id}
                        name={product.name}
                        price={product.price}
                        image={product.images?.[0]}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggle(product._id)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-destructive/5 text-muted-foreground hover:text-destructive active:scale-90 transition-all self-start"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </Container>
    </div>
  )
}
