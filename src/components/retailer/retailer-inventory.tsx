"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Warehouse,
  Package,
  AlertTriangle,
  XCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Loader2,
  ArrowDown,
  ArrowUp,
  RotateCcw,
  FileText,
  X,
  Edit3,
  History,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"
import { springSlideIn } from "@/lib/motion"

interface ProductItem {
  _id: string
  name: string
  slug: string
  sku?: string
  price: number
  images: string[]
  stock: number
  lowStockThreshold?: number
  updatedAt: string
}

interface InventoryHistory {
  _id: string
  product: { _id: string; name: string; images: string[] }
  previousQty: number
  newQty: number
  change: number
  action: "restock" | "adjustment" | "sale" | "return" | "cancellation"
  notes?: string
  createdAt: string
}

interface InventoryStats {
  totalProducts: number
  inStock: number
  lowStock: number
  outOfStock: number
}

type Tab = "all" | "low" | "out" | "history"

const ACTION_COLORS: Record<string, string> = {
  restock: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  adjustment: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  sale: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  return: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  cancellation: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

const HISTORY_ACTIONS = ["all", "restock", "adjustment", "sale", "return", "cancellation"]

export function RetailerInventory() {
  const [tab, setTab] = useState<Tab>("all")
  const [products, setProducts] = useState<ProductItem[]>([])
  const [history, setHistory] = useState<InventoryHistory[]>([])
  const [stats, setStats] = useState<InventoryStats>({ totalProducts: 0, inStock: 0, lowStock: 0, outOfStock: 0 })
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [historyFilter, setHistoryFilter] = useState("all")
  const [historyPage, setHistoryPage] = useState(1)
  const [historyTotal, setHistoryTotal] = useState(0)
  const [historyTotalPages, setHistoryTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [updateModalOpen, setUpdateModalOpen] = useState(false)
  const [bulkModalOpen, setBulkModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null)
  const [updateQty, setUpdateQty] = useState("")
  const [updateAction, setUpdateAction] = useState<"restock" | "adjustment">("restock")
  const [updateNotes, setUpdateNotes] = useState("")
  const [saving, setSaving] = useState(false)

  const [bulkEntries, setBulkEntries] = useState<{ productId: string; qty: string; notes: string }[]>([])
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
    setHistoryPage(1)
  }, [debouncedSearch, historyFilter])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      })
      if (debouncedSearch) params.set("search", debouncedSearch)

      const res = await fetch(`/api/retailer/inventory?${params}`)
      if (!res.ok) throw new Error("Failed to fetch inventory")
      const data = await res.json()
      setProducts(data.products ?? [])
      setTotal(data.total ?? 0)
      setTotalPages(data.totalPages ?? 1)
      setStats(data.stats ?? { totalProducts: 0, inStock: 0, lowStock: 0, outOfStock: 0 })
    } catch {
      setError("Failed to load inventory")
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch])

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({
        page: historyPage.toString(),
        limit: "20",
      })
      if (historyFilter !== "all") params.set("action", historyFilter)

      const res = await fetch(`/api/retailer/inventory/history?${params}`)
      if (!res.ok) throw new Error("Failed to fetch history")
      const data = await res.json()
      setHistory(data.history ?? [])
      setHistoryTotal(data.total ?? 0)
      setHistoryTotalPages(data.totalPages ?? 1)
    } catch {
      setError("Failed to load stock history")
    } finally {
      setLoading(false)
    }
  }, [historyPage, historyFilter])

  useEffect(() => {
    if (tab === "history") {
      fetchHistory()
    } else {
      fetchProducts()
    }
  }, [tab, fetchProducts, fetchHistory])

  function openUpdateModal(product: ProductItem) {
    setSelectedProduct(product)
    setUpdateQty("")
    setUpdateAction("restock")
    setUpdateNotes("")
    setUpdateModalOpen(true)
  }

  async function handleUpdateStock() {
    if (!selectedProduct) return
    const qty = parseInt(updateQty, 10)
    if (isNaN(qty) || qty <= 0) return

    setSaving(true)
    try {
      const newQty = updateAction === "restock"
        ? selectedProduct.stock + qty
        : Math.max(0, selectedProduct.stock - qty)

      const res = await fetch("/api/retailer/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          updates: [{
            productId: selectedProduct._id,
            newQty,
            action: updateAction,
            notes: updateNotes,
          }],
        }),
      })

      if (!res.ok) throw new Error("Failed to update stock")
      setUpdateModalOpen(false)
      fetchProducts()
    } catch {
      setError("Failed to update stock")
    } finally {
      setSaving(false)
    }
  }

  function addBulkEntry() {
    setBulkEntries((prev) => [...prev, { productId: "", qty: "", notes: "" }])
  }

  function updateBulkEntry(index: number, field: string, value: string) {
    setBulkEntries((prev) => {
      const next = [...prev]
      ;(next[index] as Record<string, string>)[field] = value
      return next
    })
  }

  function removeBulkEntry(index: number) {
    setBulkEntries((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleBulkUpdate() {
    const validEntries = bulkEntries.filter(
      (e) => e.productId && parseInt(e.qty, 10) > 0,
    )
    if (validEntries.length === 0) return

    setSaving(true)
    try {
      const updates = validEntries.map((e) => {
        const product = products.find((p) => p._id === e.productId)
        return {
          productId: e.productId,
          newQty: parseInt(e.qty, 10),
          action: "adjustment" as const,
          notes: e.notes,
        }
      })

      const res = await fetch("/api/retailer/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      })

      if (!res.ok) throw new Error("Failed to bulk update")
      setBulkModalOpen(false)
      setBulkEntries([])
      fetchProducts()
    } catch {
      setError("Failed to bulk update stock")
    } finally {
      setSaving(false)
    }
  }

  const filteredProducts = tab === "all"
    ? products
    : tab === "low"
      ? products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold ?? 10))
      : products.filter((p) => p.stock === 0)

  function getStatusBadge(product: ProductItem) {
    if (product.stock === 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-400">
          <XCircle className="size-3" />
          Out of Stock
        </span>
      )
    }
    if (product.stock <= (product.lowStockThreshold ?? 10)) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
          <AlertTriangle className="size-3" />
          Low Stock
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
        In Stock
      </span>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold">Inventory Management</h1>
        <p className="text-sm text-muted-foreground">Track and manage your product stock</p>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Products" value={stats.totalProducts} icon={Package} accent="bg-primary/10 text-primary" />
        <StatCard label="In Stock" value={stats.inStock} icon={Warehouse} accent="bg-green-500/10 text-green-600" />
        <StatCard label="Low Stock" value={stats.lowStock} icon={AlertTriangle} accent="bg-amber-500/10 text-amber-600" />
        <StatCard label="Out of Stock" value={stats.outOfStock} icon={XCircle} accent="bg-red-500/10 text-red-600" />
      </div>

      {/* Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex gap-1 rounded-xl border border-border bg-background p-1 overflow-x-auto">
          {([
            { key: "all", label: "All Inventory" },
            { key: "low", label: "Low Stock" },
            { key: "out", label: "Out of Stock" },
            { key: "history", label: "Stock History" },
          ] as { key: Tab; label: string }[]).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                tab === t.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setBulkEntries([{ productId: "", qty: "", notes: "" }])
            setBulkModalOpen(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >
          <Edit3 className="size-4" />
          Bulk Update
        </button>
      </div>

      {/* Search (non-history tabs) */}
      {tab !== "history" && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            ref={searchRef}
            type="text"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      )}

      {/* Content */}
      {loading ? (
        <LoadingSkeleton />
      ) : tab === "history" ? (
        /* ── Stock History Tab ── */
        <>
          <div className="flex gap-1 rounded-xl border border-border bg-background p-1 overflow-x-auto">
            {HISTORY_ACTIONS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => { setHistoryFilter(a); setHistoryPage(1) }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium capitalize whitespace-nowrap transition-colors",
                  historyFilter === a
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent",
                )}
              >
                {a}
              </button>
            ))}
          </div>
          {history.length === 0 ? (
            <EmptyState
              icon={History}
              title="No stock history"
              description="Stock changes will appear here"
              compact
            />
          ) : (
            <>
              <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Product</th>
                        <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Previous</th>
                        <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">New</th>
                        <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Change</th>
                        <th className="text-center text-xs font-medium text-muted-foreground px-4 py-3">Action</th>
                        <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Notes</th>
                        <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h) => (
                        <tr key={h._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                                {h.product?.images?.[0] ? (
                                  <img src={h.product.images[0]} alt={h.product.name} className="size-full object-cover" />
                                ) : (
                                  <Package className="size-4 text-muted-foreground" />
                                )}
                              </div>
                              <span className="text-sm font-medium truncate max-w-[180px]">{h.product?.name ?? "—"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right text-sm">{h.previousQty}</td>
                          <td className="px-4 py-3 text-right text-sm font-medium">{h.newQty}</td>
                          <td className="px-4 py-3 text-right">
                            <span className={cn(
                              "inline-flex items-center gap-0.5 text-sm font-medium",
                              h.change > 0 ? "text-green-600" : "text-red-600",
                            )}>
                              {h.change > 0 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
                              {h.change > 0 ? "+" : ""}{h.change}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={cn(
                              "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                              ACTION_COLORS[h.action] ?? "bg-muted text-muted-foreground",
                            )}>
                              {h.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground truncate max-w-[160px]">{h.notes || "—"}</td>
                          <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                            {new Date(h.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="md:hidden space-y-3">
                {history.map((h) => (
                  <div key={h._id} className="rounded-xl border border-border bg-background p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                        {h.product?.images?.[0] ? (
                          <img src={h.product.images[0]} alt={h.product.name} className="size-full object-cover" />
                        ) : (
                          <Package className="size-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{h.product?.name ?? "—"}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {new Date(h.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                        ACTION_COLORS[h.action] ?? "bg-muted text-muted-foreground",
                      )}>
                        {h.action}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground">{h.previousQty}</span>
                      <span className="text-muted-foreground">→</span>
                      <span className="font-medium">{h.newQty}</span>
                      <span className={cn("ml-auto font-medium", h.change > 0 ? "text-green-600" : "text-red-600")}>
                        {h.change > 0 ? "+" : ""}{h.change}
                      </span>
                    </div>
                    {h.notes && <p className="mt-2 text-xs text-muted-foreground">{h.notes}</p>}
                  </div>
                ))}
              </div>
              {historyTotalPages > 1 && (
                <Pagination page={historyPage} totalPages={historyTotalPages} onPageChange={setHistoryPage} total={historyTotal} />
              )}
            </>
          )}
        </>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Warehouse}
          title={tab === "low" ? "No low stock products" : tab === "out" ? "No out of stock products" : "No products found"}
          description={debouncedSearch ? "Try adjusting your search terms" : "Products will appear here once added"}
          compact
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Product</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">SKU</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Stock</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Threshold</th>
                    <th className="text-center text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Last Updated</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3 w-32">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const isLow = product.stock > 0 && product.stock <= (product.lowStockThreshold ?? 10)
                    const isOut = product.stock === 0
                    return (
                      <tr
                        key={product._id}
                        className={cn(
                          "border-b border-border last:border-0 hover:bg-muted/30 transition-colors",
                          isOut && "bg-red-50/50 dark:bg-red-900/5",
                          isLow && !isOut && "bg-amber-50/50 dark:bg-amber-900/5",
                        )}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                              {product.images?.[0] ? (
                                <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                              ) : (
                                <Package className="size-4 text-muted-foreground" />
                              )}
                            </div>
                            <span className="text-sm font-medium truncate max-w-[200px]">{product.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{product.sku || "—"}</td>
                        <td className="px-4 py-3 text-right text-sm font-medium">{product.stock}</td>
                        <td className="px-4 py-3 text-right text-xs text-muted-foreground">{product.lowStockThreshold ?? 10}</td>
                        <td className="px-4 py-3 text-center">{getStatusBadge(product)}</td>
                        <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                          {new Date(product.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openUpdateModal(product)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                          >
                            <Edit3 className="size-3" />
                            {isOut || isLow ? "Restock" : "Update"}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filteredProducts.map((product) => {
              const isLow = product.stock > 0 && product.stock <= (product.lowStockThreshold ?? 10)
              const isOut = product.stock === 0
              return (
                <div
                  key={product._id}
                  className={cn(
                    "rounded-xl border border-border bg-background p-4",
                    isOut && "border-red-200 dark:border-red-900/30",
                    isLow && !isOut && "border-amber-200 dark:border-amber-900/30",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                      ) : (
                        <Package className="size-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        {getStatusBadge(product)}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        {product.sku && <span className="font-mono">{product.sku}</span>}
                        <span>Threshold: {product.lowStockThreshold ?? 10}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className={cn(
                          "text-lg font-bold",
                          isOut && "text-red-600",
                          isLow && !isOut && "text-amber-600",
                        )}>
                          {product.stock}
                          <span className="text-xs font-normal text-muted-foreground ml-1">units</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => openUpdateModal(product)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                        >
                          <Edit3 className="size-3" />
                          {isOut || isLow ? "Restock" : "Update"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} total={total} />
          )}
        </>
      )}

      {/* ── Update Stock Modal ── */}
      <AnimatePresence>
        {updateModalOpen && selectedProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40"
              onClick={() => setUpdateModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-xl">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base font-bold">Update Stock</h2>
                  <button
                    type="button"
                    onClick={() => setUpdateModalOpen(false)}
                    className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground transition-colors"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 mb-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-background overflow-hidden">
                    {selectedProduct.images?.[0] ? (
                      <img src={selectedProduct.images[0]} alt={selectedProduct.name} className="size-full object-cover" />
                    ) : (
                      <Package className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{selectedProduct.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Current stock: <span className="font-semibold text-foreground">{selectedProduct.stock}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2">
                    {(["restock", "adjustment"] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setUpdateAction(a)}
                        className={cn(
                          "flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition-colors",
                          updateAction === a
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:bg-accent",
                        )}
                      >
                        {a === "restock" ? (
                          <span className="flex items-center justify-center gap-1.5">
                            <Plus className="size-4" /> Restock
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-1.5">
                            <Edit3 className="size-4" /> Adjustment
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      {updateAction === "restock" ? "Quantity to Add" : "Quantity to Remove"}
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setUpdateQty((v) => Math.max(1, parseInt(v || "0", 10) - 1).toString())}
                        className="flex size-10 items-center justify-center rounded-xl border border-border hover:bg-accent transition-colors"
                      >
                        <Minus className="size-4" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={updateQty}
                        onChange={(e) => setUpdateQty(e.target.value)}
                        placeholder="0"
                        className="flex-1 h-10 rounded-xl border border-border bg-background px-4 text-center text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <button
                        type="button"
                        onClick={() => setUpdateQty((v) => (parseInt(v || "0", 10) + 1).toString())}
                        className="flex size-10 items-center justify-center rounded-xl border border-border hover:bg-accent transition-colors"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                    {updateQty && parseInt(updateQty, 10) > 0 && (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        New stock:{" "}
                        <span className="font-semibold text-foreground">
                          {updateAction === "restock"
                            ? selectedProduct.stock + parseInt(updateQty, 10)
                            : Math.max(0, selectedProduct.stock - parseInt(updateQty, 10))}
                        </span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Notes (optional)</label>
                    <textarea
                      value={updateNotes}
                      onChange={(e) => setUpdateNotes(e.target.value)}
                      placeholder="Reason for change..."
                      rows={3}
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setUpdateModalOpen(false)}
                    className="flex-1 h-10 rounded-xl border border-border text-sm font-medium hover:bg-accent transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleUpdateStock}
                    disabled={saving || !updateQty || parseInt(updateQty, 10) <= 0}
                    className="flex-1 h-10 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                  >
                    {saving && <Loader2 className="size-4 animate-spin" />}
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Bulk Update Modal ── */}
      <AnimatePresence>
        {bulkModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40"
              onClick={() => setBulkModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="w-full max-w-2xl max-h-[80vh] rounded-2xl border border-border bg-background shadow-xl flex flex-col">
                <div className="flex items-center justify-between p-6 pb-4 shrink-0">
                  <h2 className="text-base font-bold">Bulk Stock Update</h2>
                  <button
                    type="button"
                    onClick={() => setBulkModalOpen(false)}
                    className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground transition-colors"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 space-y-3">
                  {bulkEntries.length === 0 ? (
                    <div className="text-center py-8 text-sm text-muted-foreground">
                      No entries. Click "Add Row" to start.
                    </div>
                  ) : (
                    bulkEntries.map((entry, i) => (
                      <div key={i} className="flex items-start gap-2 rounded-xl border border-border p-3">
                        <div className="flex-1 space-y-2">
                          <select
                            value={entry.productId}
                            onChange={(e) => updateBulkEntry(i, "productId", e.target.value)}
                            className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                          >
                            <option value="">Select product...</option>
                            {products.map((p) => (
                              <option key={p._id} value={p._id}>
                                {p.name} ({p.sku || "no SKU"}) — stock: {p.stock}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min="0"
                              value={entry.qty}
                              onChange={(e) => updateBulkEntry(i, "qty", e.target.value)}
                              placeholder="New qty"
                              className="flex-1 h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                            />
                            <input
                              type="text"
                              value={entry.notes}
                              onChange={(e) => updateBulkEntry(i, "notes", e.target.value)}
                              placeholder="Notes"
                              className="flex-1 h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeBulkEntry(i)}
                          className="flex size-9 items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex items-center justify-between p-6 pt-4 border-t border-border shrink-0">
                  <button
                    type="button"
                    onClick={addBulkEntry}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-accent transition-colors"
                  >
                    <Plus className="size-3.5" />
                    Add Row
                  </button>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setBulkModalOpen(false)}
                      className="h-9 px-4 rounded-xl border border-border text-sm font-medium hover:bg-accent transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkUpdate}
                      disabled={saving || bulkEntries.every((e) => !e.productId || !e.qty)}
                      className="h-9 px-4 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
                    >
                      {saving && <Loader2 className="size-4 animate-spin" />}
                      Save All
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

/* ── Sub-components ── */

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string
  value: number
  icon: typeof Package
  accent: string
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-4 md:p-5">
      <div className="flex items-center gap-3">
        <div className={cn("flex size-10 items-center justify-center rounded-lg", accent)}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold truncate">{value}</p>
        </div>
      </div>
    </div>
  )
}

function Pagination({
  page,
  totalPages,
  onPageChange,
  total,
}: {
  page: number
  totalPages: number
  onPageChange: (p: number) => void
  total: number
}) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-xs text-muted-foreground">
        Page {page} of {totalPages} ({total} items)
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
        <div className="p-4 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 animate-pulse">
              <div className="size-10 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 bg-muted rounded" />
                <div className="h-3 w-24 bg-muted rounded" />
              </div>
              <div className="h-4 w-12 bg-muted rounded" />
              <div className="h-5 w-16 bg-muted rounded-full" />
              <div className="h-8 w-20 bg-muted rounded-lg" />
            </div>
          ))}
        </div>
      </div>
      <div className="md:hidden space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border border-border bg-background p-4">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 bg-muted rounded" />
                <div className="h-3 w-1/3 bg-muted rounded" />
                <div className="h-6 w-1/4 bg-muted rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
