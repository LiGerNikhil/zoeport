"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Percent,
  Package,
  Loader2,
  Calendar,
  Tag,
  X,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"

interface ProductItem {
  _id: string
  name: string
  slug: string
  sku?: string
  images: string[]
  price: number
  comparePrice?: number
  discount?: number
}

export default function RetailerDiscounts() {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [discountValue, setDiscountValue] = useState("")
  const [saving, setSaving] = useState(false)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/retailer/products?limit=200")
      if (!res.ok) throw new Error("Failed to fetch products")
      const data = await res.json()
      setProducts(data.products ?? [])
    } catch {
      setError("Failed to load products")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  function startEdit(product: ProductItem) {
    setEditingId(product._id)
    setDiscountValue((product.discount ?? 0).toString())
  }

  async function saveDiscount(product: ProductItem) {
    const val = parseFloat(discountValue) || 0
    if (val < 0 || val > 100) return

    setSaving(true)
    try {
      const newPrice = val > 0
        ? Math.round(product.price * (1 - val / 100) * 100) / 100
        : product.price

      const res = await fetch(`/api/retailer/products/${product._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discount: val,
          ...(val > 0 ? { comparePrice: product.price } : {}),
        }),
      })

      if (!res.ok) throw new Error("Failed to save")
      setEditingId(null)
      fetchProducts()
    } catch {
      setError("Failed to save discount")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold">Discounts & Offers</h1>
        <p className="text-sm text-muted-foreground">Set discount percentages on your products</p>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border bg-background p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="size-12 rounded-lg bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-20 bg-muted rounded" />
                </div>
              </div>
              <div className="h-10 bg-muted rounded-xl" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products found"
          description="Add products to start setting discounts"
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => {
            const isEditing = editingId === product._id
            const currentDiscount = product.discount ?? 0

            return (
              <div
                key={product._id}
                className={cn(
                  "rounded-xl border bg-background p-4 transition-colors",
                  currentDiscount > 0
                    ? "border-green-200 dark:border-green-900/30"
                    : "border-border",
                )}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                    ) : (
                      <Package className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-sm font-semibold">{formatCurrency(product.price)}</span>
                      {product.comparePrice && product.comparePrice > product.price && (
                        <span className="text-[10px] text-muted-foreground line-through">
                          {formatCurrency(product.comparePrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        placeholder="0"
                        autoFocus
                        className="w-full h-10 rounded-xl border border-primary bg-background px-4 pr-8 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      New price: {formatCurrency(
                        Math.round(product.price * (1 - (parseFloat(discountValue) || 0) / 100) * 100) / 100,
                      )}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="flex-1 h-8 rounded-lg border border-border text-xs font-medium hover:bg-accent transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveDiscount(product)}
                        disabled={saving}
                        className="flex-1 h-8 rounded-lg bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors inline-flex items-center justify-center gap-1"
                      >
                        {saving && <Loader2 className="size-3 animate-spin" />}
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(product)}
                    className={cn(
                      "w-full h-10 rounded-xl border border-dashed text-sm font-medium transition-colors inline-flex items-center justify-center gap-2",
                      currentDiscount > 0
                        ? "border-green-300 bg-green-50 text-green-700 hover:bg-green-100 dark:border-green-900/30 dark:bg-green-900/10 dark:text-green-400"
                        : "border-border text-muted-foreground hover:bg-accent",
                    )}
                  >
                    <Tag className="size-4" />
                    {currentDiscount > 0 ? `${currentDiscount}% off — Edit` : "Add Discount"}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
