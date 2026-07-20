"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  IndianRupee,
  Search,
  Package,
  Loader2,
  Percent,
  TrendingUp,
  Info,
  Edit3,
  X,
  Calculator,
  Tag,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Input } from "@/components/ui/input"
import { springSlideIn } from "@/lib/motion"

interface ProductItem {
  _id: string
  name: string
  slug: string
  sku?: string
  images: string[]
  price: number
  comparePrice?: number
  costPrice?: number
  discount?: number
  tax?: number
  commission?: number
}

interface RetailerProfile {
  defaultCommission?: number
  platformFee?: number
}

interface PricingCalc {
  mrp: number
  sellingPrice: number
  costPrice: number
  discountPct: number
  grossProfit: number
  commissionPct: number
  commissionAmt: number
  gstPct: number
  gstAmt: number
  platformFee: number
  netEarnings: number
}

function calculatePricing(
  mrp: number,
  sellingPrice: number,
  costPrice: number,
  commissionPct: number,
  gstPct: number,
  platformFee: number,
): PricingCalc {
  const discountPct = mrp > 0 ? Math.round(((mrp - sellingPrice) / mrp) * 100 * 100) / 100 : 0
  const grossProfit = sellingPrice - costPrice
  const commissionAmt = Math.round(sellingPrice * (commissionPct / 100) * 100) / 100
  const gstAmt = Math.round(sellingPrice * (gstPct / 100) * 100) / 100
  const netEarnings = Math.round((sellingPrice - costPrice - commissionAmt - gstAmt - platformFee) * 100) / 100

  return {
    mrp,
    sellingPrice,
    costPrice,
    discountPct,
    grossProfit,
    commissionPct,
    commissionAmt,
    gstPct,
    gstAmt,
    platformFee,
    netEarnings,
  }
}

export function RetailerPricing() {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [allProducts, setAllProducts] = useState<ProductItem[]>([])
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<RetailerProfile>({ defaultCommission: 10, platformFee: 0 })

  const [mrp, setMrp] = useState("0")
  const [sellingPrice, setSellingPrice] = useState("0")
  const [costPrice, setCostPrice] = useState("0")
  const [taxPct, setTaxPct] = useState("0")
  const [commissionPct, setCommissionPct] = useState("10")
  const [platformFee, setPlatformFee] = useState("0")

  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkDiscount, setBulkDiscount] = useState("")
  const [bulkDiscountType, setBulkDiscountType] = useState<"percent" | "flat">("percent")
  const [bulkSelected, setBulkSelected] = useState<Set<string>>(new Set())
  const [bulkSaving, setBulkSaving] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [prodRes, profileRes] = await Promise.allSettled([
        fetch("/api/retailer/products?limit=200"),
        fetch("/api/retailer/profile"),
      ])

      if (prodRes.status === "fulfilled" && prodRes.value.ok) {
        const data = await prodRes.value.json()
        setAllProducts(data.products ?? [])
        setProducts(data.products ?? [])
      }

      if (profileRes.status === "fulfilled" && profileRes.value.ok) {
        const data = await profileRes.value.json()
        if (data.defaultCommission !== undefined) {
          setProfile({
            defaultCommission: data.defaultCommission ?? 10,
            platformFee: data.platformFee ?? 0,
          })
        }
      }
    } catch {
      setError("Failed to load products")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      setProducts(
        allProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku?.toLowerCase().includes(q),
        ),
      )
    } else {
      setProducts(allProducts)
    }
  }, [debouncedSearch, allProducts])

  useEffect(() => {
    if (selectedProduct) {
      const p = selectedProduct
      setMrp((p.comparePrice ?? p.price).toString())
      setSellingPrice(p.price.toString())
      setCostPrice((p.costPrice ?? 0).toString())
      setTaxPct((p.tax ?? 0).toString())
      setCommissionPct((p.commission ?? profile.defaultCommission ?? 10).toString())
      setPlatformFee((profile.platformFee ?? 0).toString())
    }
  }, [selectedProduct, profile])

  const calc = calculatePricing(
    parseFloat(mrp) || 0,
    parseFloat(sellingPrice) || 0,
    parseFloat(costPrice) || 0,
    parseFloat(commissionPct) || 0,
    parseFloat(taxPct) || 0,
    parseFloat(platformFee) || 0,
  )

  function selectProduct(product: ProductItem) {
    setSelectedProduct(product)
  }

  async function handleSave() {
    if (!selectedProduct) return
    setSaving(true)
    try {
      const res = await fetch(`/api/retailer/products/${selectedProduct._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: parseFloat(sellingPrice) || 0,
          comparePrice: parseFloat(mrp) || 0,
          costPrice: parseFloat(costPrice) || 0,
          tax: parseFloat(taxPct) || 0,
          commission: parseFloat(commissionPct) || 0,
        }),
      })
      if (!res.ok) throw new Error("Failed to save")

      setSelectedProduct((prev) =>
        prev
          ? {
              ...prev,
              price: parseFloat(sellingPrice) || 0,
              comparePrice: parseFloat(mrp) || 0,
              costPrice: parseFloat(costPrice) || 0,
              tax: parseFloat(taxPct) || 0,
              commission: parseFloat(commissionPct) || 0,
            }
          : null,
      )
    } catch {
      setError("Failed to save pricing")
    } finally {
      setSaving(false)
    }
  }

  function toggleBulkSelect(id: string) {
    setBulkSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleBulkApply() {
    if (bulkSelected.size === 0 || !bulkDiscount) return
    setBulkSaving(true)
    try {
      const discountVal = parseFloat(bulkDiscount) || 0
      const updates = Array.from(bulkSelected).map((id) => {
        const product = allProducts.find((p) => p._id === id)
        if (!product) return null

        let newPrice: number
        if (bulkDiscountType === "percent") {
          newPrice = Math.round(product.price * (1 - discountVal / 100) * 100) / 100
        } else {
          newPrice = Math.max(0, product.price - discountVal)
        }

        return fetch(`/api/retailer/products/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ price: newPrice, comparePrice: product.price }),
        })
      }).filter(Boolean)

      await Promise.all(updates)
      setBulkOpen(false)
      setBulkSelected(new Set())
      setBulkDiscount("")
      fetchProducts()
    } catch {
      setError("Failed to apply bulk pricing")
    } finally {
      setBulkSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">Pricing Engine</h1>
          <p className="text-sm text-muted-foreground">Manage product pricing and margins</p>
        </div>
        <button
          type="button"
          onClick={() => { setBulkDiscount(""); setBulkSelected(new Set()); setBulkOpen(true) }}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >
          <Percent className="size-4" />
          Bulk Edit Pricing
        </button>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {/* Info banner */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 dark:border-blue-900/30 dark:bg-blue-900/10 p-4">
        <div className="flex items-start gap-3">
          <Info className="size-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300">How Pricing Works</p>
            <p className="text-xs text-blue-700 dark:text-blue-400 mt-0.5">
              Set your MRP (compare price), selling price, and cost price. The platform automatically calculates discounts,
              commissions, GST, and your net earnings. You can override the default commission rate per product.
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Product selector */}
        <div className="lg:col-span-1 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="rounded-xl border border-border bg-background max-h-[calc(100vh-280px)] overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 animate-pulse">
                    <div className="size-10 rounded-lg bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-32 bg-muted rounded" />
                      <div className="h-3 w-20 bg-muted rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="py-8">
                <EmptyState
                  icon={Package}
                  title="No products"
                  description="Add products to manage their pricing"
                  compact
                />
              </div>
            ) : (
              <div className="divide-y divide-border">
                {products.map((product) => (
                  <button
                    key={product._id}
                    type="button"
                    onClick={() => selectProduct(product)}
                    className={cn(
                      "flex items-center gap-3 w-full px-3 py-3 text-left hover:bg-accent/50 transition-colors",
                      selectedProduct?._id === product._id && "bg-primary/5 border-l-2 border-primary",
                    )}
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                      ) : (
                        <Package className="size-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{formatCurrency(product.price)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pricing panel */}
        <div className="lg:col-span-2">
          {!selectedProduct ? (
            <div className="rounded-xl border border-border bg-background">
              <EmptyState
                icon={Calculator}
                title="Select a product"
                description="Choose a product from the list to view and edit its pricing"
                compact
              />
            </div>
          ) : (
            <div className="space-y-5">
              {/* Product info */}
              <div className="flex items-center gap-4 p-4 rounded-xl border border-border bg-background">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-muted overflow-hidden">
                  {selectedProduct.images?.[0] ? (
                    <img src={selectedProduct.images[0]} alt={selectedProduct.name} className="size-full object-cover" />
                  ) : (
                    <Package className="size-6 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold truncate">{selectedProduct.name}</h2>
                  {selectedProduct.sku && (
                    <p className="text-xs text-muted-foreground font-mono">{selectedProduct.sku}</p>
                  )}
                </div>
              </div>

              {/* Pricing breakdown */}
              <div className="rounded-xl border border-border bg-background p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold">Pricing Breakdown</h3>
                </div>

                <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
                  <BreakdownRow label="MRP" value={formatCurrency(calc.mrp)} />
                  <BreakdownRow label="Selling Price" value={formatCurrency(calc.sellingPrice)} highlight />
                  <BreakdownRow
                    label="Discount"
                    value={`${calc.discountPct.toFixed(1)}%`}
                    valueClass={calc.discountPct > 0 ? "text-green-600" : ""}
                  />
                  <BreakdownRow label="Cost Price" value={formatCurrency(calc.costPrice)} />
                  <BreakdownRow
                    label="Gross Profit"
                    value={formatCurrency(calc.grossProfit)}
                    valueClass={calc.grossProfit >= 0 ? "text-green-600" : "text-red-600"}
                  />
                  <BreakdownRow
                    label={`Commission (${calc.commissionPct}%)`}
                    value={`-${formatCurrency(calc.commissionAmt)}`}
                    valueClass="text-red-500"
                  />
                  <BreakdownRow
                    label={`GST (${calc.gstPct}%)`}
                    value={`-${formatCurrency(calc.gstAmt)}`}
                    valueClass="text-red-500"
                  />
                  <BreakdownRow
                    label="Platform Fee"
                    value={`-${formatCurrency(calc.platformFee)}`}
                    valueClass="text-red-500"
                  />
                  <div className="sm:col-span-2 border-t border-border pt-3 mt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">Net Earnings</span>
                      <span className={cn(
                        "text-lg font-bold",
                        calc.netEarnings >= 0 ? "text-green-600" : "text-red-600",
                      )}>
                        {formatCurrency(calc.netEarnings)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing editor */}
              <div className="rounded-xl border border-border bg-background p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Edit3 className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold">Edit Pricing</h3>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">MRP (Compare Price)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={mrp}
                        onChange={(e) => setMrp(e.target.value)}
                        className="w-full h-10 rounded-xl border border-border bg-background pl-8 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Selling Price</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={sellingPrice}
                        onChange={(e) => setSellingPrice(e.target.value)}
                        className="w-full h-10 rounded-xl border border-border bg-background pl-8 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Cost Price</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={costPrice}
                        onChange={(e) => setCostPrice(e.target.value)}
                        className="w-full h-10 rounded-xl border border-border bg-background pl-8 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">GST %</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={taxPct}
                        onChange={(e) => setTaxPct(e.target.value)}
                        className="w-full h-10 rounded-xl border border-border bg-background px-4 pr-8 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Commission %</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={commissionPct}
                        onChange={(e) => setCommissionPct(e.target.value)}
                        className="w-full h-10 rounded-xl border border-border bg-background px-4 pr-8 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Platform Fee</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={platformFee}
                        onChange={(e) => setPlatformFee(e.target.value)}
                        className="w-full h-10 rounded-xl border border-border bg-background pl-8 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end mt-5">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform disabled:opacity-50"
                  >
                    {saving && <Loader2 className="size-4 animate-spin" />}
                    Save Pricing
                  </button>
                </div>
              </div>

              {/* Commission info */}
              <div className="rounded-xl border border-border bg-background p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Info className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold">Commission Info</h3>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-xl bg-muted/50">
                    <p className="text-xs text-muted-foreground">Default Commission Rate</p>
                    <p className="text-lg font-bold mt-0.5">{profile.defaultCommission ?? 10}%</p>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/50">
                    <p className="text-xs text-muted-foreground">Current Product Commission</p>
                    <p className="text-lg font-bold mt-0.5">{commissionPct || 0}%</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  You can override the commission rate per product. The platform commission is deducted from your selling price before GST is applied.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Bulk Edit Modal ── */}
      <AnimatePresence>
        {bulkOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40"
              onClick={() => setBulkOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="w-full max-w-2xl max-h-[80vh] rounded-2xl border border-border bg-background shadow-xl flex flex-col">
                <div className="flex items-center justify-between p-6 pb-4 shrink-0">
                  <h2 className="text-base font-bold">Bulk Edit Pricing</h2>
                  <button
                    type="button"
                    onClick={() => setBulkOpen(false)}
                    className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground transition-colors"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="px-6 space-y-4 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        {bulkDiscountType === "percent" ? "Discount %" : "Flat Discount"}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                          {bulkDiscountType === "percent" ? "%" : "₹"}
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={bulkDiscount}
                          onChange={(e) => setBulkDiscount(e.target.value)}
                          placeholder="0"
                          className="w-full h-10 rounded-xl border border-border bg-background pl-8 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-5">
                      {(["percent", "flat"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setBulkDiscountType(t)}
                          className={cn(
                            "rounded-lg px-3 py-2 text-xs font-medium capitalize transition-colors",
                            bulkDiscountType === t
                              ? "bg-primary text-primary-foreground"
                              : "border border-border text-muted-foreground hover:bg-accent",
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This will set a new selling price by applying the {bulkDiscountType === "percent" ? "percentage" : "flat amount"} discount on each selected product&apos;s current price. The original price will be saved as the compare price.
                  </p>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <div className="space-y-1">
                    {allProducts.map((product) => (
                      <label
                        key={product._id}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-accent/50 cursor-pointer transition-colors",
                          bulkSelected.has(product._id) && "bg-primary/5",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={bulkSelected.has(product._id)}
                          onChange={() => toggleBulkSelect(product._id)}
                          className="size-4 rounded border-input accent-primary"
                        />
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                          {product.images?.[0] ? (
                            <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                          ) : (
                            <Package className="size-3.5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{formatCurrency(product.price)}</p>
                        </div>
                        {bulkDiscount && (
                          <span className="text-xs font-medium text-green-600 shrink-0">
                            → {formatCurrency(
                              bulkDiscountType === "percent"
                                ? Math.round(product.price * (1 - parseFloat(bulkDiscount) / 100) * 100) / 100
                                : Math.max(0, product.price - parseFloat(bulkDiscount)),
                            )}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-6 pt-4 border-t border-border shrink-0">
                  <span className="text-xs text-muted-foreground">{bulkSelected.size} products selected</span>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setBulkOpen(false)}
                      className="h-9 px-4 rounded-xl border border-border text-sm font-medium hover:bg-accent transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkApply}
                      disabled={bulkSaving || bulkSelected.size === 0 || !bulkDiscount}
                      className="h-9 px-4 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
                    >
                      {bulkSaving && <Loader2 className="size-4 animate-spin" />}
                      Apply to {bulkSelected.size} products
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function BreakdownRow({
  label,
  value,
  valueClass,
  highlight,
}: {
  label: string
  value: string
  valueClass?: string
  highlight?: boolean
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className={cn("text-sm", highlight ? "font-semibold" : "text-muted-foreground")}>{label}</span>
      <span className={cn("text-sm font-medium", valueClass)}>{value}</span>
    </div>
  )
}
