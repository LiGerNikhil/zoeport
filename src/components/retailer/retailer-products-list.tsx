"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Package,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  X,
  Loader2,
  Eye,
  Copy,
  Archive,
  CheckSquare,
  Square,
  Percent,
  ArchiveRestore,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"
import { RetailerProductForm } from "./retailer-product-form"
import { springSlideIn } from "@/lib/motion"

interface ProductItem {
  _id: string
  name: string
  slug: string
  sku?: string
  barcode?: string
  price: number
  comparePrice?: number
  costPrice?: number
  discount?: number
  stock: number
  lowStockThreshold?: number
  images: string[]
  category?: { _id: string; name: string } | null
  subCategory?: { _id: string; name: string } | null
  isActive: boolean
  approvalStatus: string
  visibility: string
  brand?: string
  tags: string[]
  variants?: { name: string; value: string }[]
  createdAt: string
}

const APPROVAL_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  draft: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
}

const STATUS_TABS = ["all", "pending", "approved", "rejected", "draft"]

export function RetailerProductsList() {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkAction, setBulkAction] = useState<"delete" | "archive" | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
    setSelected(new Set())
  }, [debouncedSearch, statusFilter])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
        status: statusFilter === "draft" ? "all" : statusFilter,
      })
      if (statusFilter === "draft") params.set("visibility", "draft")
      if (debouncedSearch) params.set("search", debouncedSearch)

      const res = await fetch(`/api/retailer/products?${params}`)
      if (!res.ok) throw new Error("Failed to fetch products")
      const data = await res.json()
      setProducts(data.products ?? [])
      setTotal(data.total ?? 0)
      setTotalPages(data.totalPages ?? 1)
    } catch {
      setError("Failed to load products")
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, debouncedSearch])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    if (selected.size === products.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(products.map((p) => p._id)))
    }
  }

  function openAdd() {
    setEditId(null)
    setFormOpen(true)
  }

  function openEdit(id: string) {
    setEditId(id)
    setFormOpen(true)
  }

  async function handleDuplicate(product: ProductItem) {
    setActionLoading(product._id)
    try {
      const res = await fetch("/api/retailer/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${product.name} (Copy)`,
          description: "",
          price: product.price,
          comparePrice: product.comparePrice,
          stock: product.stock,
          sku: product.sku ? `${product.sku}-COPY` : "",
          images: product.images,
          category: product.category?._id ?? null,
          brand: product.brand,
          tags: product.tags,
        }),
      })
      if (res.ok) fetchProducts()
    } catch {
      /* silent */
    } finally {
      setActionLoading(null)
    }
  }

  async function handleArchive(id: string) {
    setActionLoading(id)
    try {
      await fetch(`/api/retailer/products/${id}`, { method: "DELETE" })
      fetchProducts()
    } catch {
      /* silent */
    } finally {
      setActionLoading(null)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Permanently delete this product?")) return
    setActionLoading(id)
    try {
      await fetch(`/api/retailer/products/${id}?permanent=true`, { method: "DELETE" })
      fetchProducts()
    } catch {
      /* silent */
    } finally {
      setActionLoading(null)
    }
  }

  async function handleBulkAction(action: "delete" | "archive") {
    if (selected.size === 0) return
    if (action === "delete" && !confirm(`Delete ${selected.size} product(s)? This cannot be undone.`)) return
    if (action === "archive" && !confirm(`Archive ${selected.size} product(s)?`)) return
    setBulkAction(action)
    try {
      await fetch("/api/retailer/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, productIds: Array.from(selected) }),
      })
      setSelected(new Set())
      fetchProducts()
    } catch {
      /* silent */
    } finally {
      setBulkAction(null)
    }
  }

  const hasSelected = selected.size > 0

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">{total} products</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform"
        >
          <Plus className="size-4" />
          Add Product
        </button>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {/* Bulk action toolbar */}
      <AnimatePresence>
        {hasSelected && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 px-4 py-2.5"
          >
            <span className="text-xs font-medium text-muted-foreground">
              {selected.size} selected
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleBulkAction("archive")}
                disabled={bulkAction !== null}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50 transition-colors"
              >
                <ArchiveRestore className="size-3.5" />
                Archive
              </button>
              <button
                type="button"
                onClick={() => handleBulkAction("delete")}
                disabled={bulkAction !== null}
                className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50 transition-colors"
              >
                {bulkAction === "delete" ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
                Delete
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="ml-auto rounded-lg p-1.5 hover:bg-accent text-muted-foreground transition-colors"
            >
              <X className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            ref={searchRef}
            type="text"
            placeholder="Search by name, SKU or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex gap-1 rounded-xl border border-border bg-background p-1 overflow-x-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => { setStatusFilter(tab); setPage(1) }}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium capitalize whitespace-nowrap transition-colors",
                statusFilter === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSkeleton />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products found"
          description={debouncedSearch || statusFilter !== "all" ? "Try adjusting your filters or search terms" : "Add your first product to get started"}
          action={!debouncedSearch && statusFilter === "all" ? { label: "Add Product", onClick: openAdd } : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="w-10 px-4 py-3">
                      <button
                        type="button"
                        onClick={toggleSelectAll}
                        className="flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {selected.size === products.length ? (
                          <CheckSquare className="size-4" />
                        ) : (
                          <Square className="size-4" />
                        )}
                      </button>
                    </th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Product</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">SKU</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Category</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Stock</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Price</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Discount</th>
                    <th className="text-center text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                    <th className="text-center text-xs font-medium text-muted-foreground px-4 py-3">Approval</th>
                    <th className="w-24 text-right text-xs font-medium text-muted-foreground px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const isLowStock = product.stock <= (product.lowStockThreshold ?? 10) && product.stock > 0
                    const isOutOfStock = product.stock === 0
                    return (
                      <tr
                        key={product._id}
                        className={cn(
                          "border-b border-border last:border-0 hover:bg-muted/30 transition-colors",
                          selected.has(product._id) && "bg-primary/5",
                        )}
                      >
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleSelect(product._id)}
                            className="flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                          >
                            {selected.has(product._id) ? (
                              <CheckSquare className="size-4 text-primary" />
                            ) : (
                              <Square className="size-4" />
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                              {product.images?.[0] ? (
                                <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                              ) : (
                                <Package className="size-5 text-muted-foreground" />
                              )}
                            </div>
                            <div className="min-w-0 max-w-[220px]">
                              <p className="text-sm font-medium truncate">{product.name}</p>
                              {product.brand && (
                                <p className="text-[11px] text-muted-foreground">{product.brand}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                          {product.sku || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {product.category?.name ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
                              isOutOfStock && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                              isLowStock && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
                              !isLowStock && !isOutOfStock && "text-foreground",
                            )}
                          >
                            {isOutOfStock ? "Out of stock" : product.stock}
                            {isLowStock && <span className="text-[10px]">low</span>}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-medium">
                          {formatCurrency(product.price)}
                          {product.comparePrice && product.comparePrice > product.price && (
                            <span className="ml-1 text-[10px] text-muted-foreground line-through">
                              {formatCurrency(product.comparePrice)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                          {product.discount ? (
                            <span className="inline-flex items-center gap-0.5 font-medium text-green-600 dark:text-green-400">
                              <Percent className="size-3" />
                              {product.discount}%
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                            product.isActive
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                          )}>
                            {product.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                            APPROVAL_COLORS[product.approvalStatus] || APPROVAL_COLORS.draft,
                          )}>
                            {product.approvalStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              onClick={() => window.open(`/products/${product.slug}`, "_blank")}
                              className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                              aria-label="View"
                            >
                              <Eye className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(product._id)}
                              className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                              aria-label="Edit"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(product)}
                              disabled={actionLoading === product._id}
                              className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                              aria-label="Duplicate"
                            >
                              {actionLoading === product._id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleArchive(product._id)}
                              disabled={actionLoading === product._id}
                              className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                              aria-label="Archive"
                            >
                              <Archive className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(product._id)}
                              disabled={actionLoading === product._id}
                              className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-destructive transition-colors disabled:opacity-40"
                              aria-label="Delete"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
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
            {products.map((product) => {
              const isLowStock = product.stock <= (product.lowStockThreshold ?? 10) && product.stock > 0
              const isOutOfStock = product.stock === 0
              return (
                <div
                  key={product._id}
                  className={cn(
                    "rounded-xl border border-border bg-background p-4 transition-colors",
                    selected.has(product._id) && "border-primary/30 bg-primary/5",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSelect(product._id)}
                      className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {selected.has(product._id) ? (
                        <CheckSquare className="size-4 text-primary" />
                      ) : (
                        <Square className="size-4" />
                      )}
                    </button>
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
                      ) : (
                        <Package className="size-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{product.name}</p>
                          {product.brand && (
                            <p className="text-[11px] text-muted-foreground">{product.brand}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEdit(product._id)}
                            className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground"
                            aria-label="Edit"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product._id)}
                            className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-destructive"
                            aria-label="Delete"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="text-sm font-semibold">{formatCurrency(product.price)}</span>
                        {product.discount ? (
                          <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                            -{product.discount}%
                          </span>
                        ) : null}
                        <span className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                          APPROVAL_COLORS[product.approvalStatus] || APPROVAL_COLORS.draft,
                        )}>
                          {product.approvalStatus}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className={cn(
                          isOutOfStock && "text-destructive font-medium",
                          isLowStock && "text-amber-600 dark:text-amber-400 font-medium",
                        )}>
                          {isOutOfStock ? "Out of stock" : `${product.stock} in stock`}
                        </span>
                        {product.sku && (
                          <span className="font-mono">{product.sku}</span>
                        )}
                        {product.category && (
                          <span>{product.category.name}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Form drawer */}
      <AnimatePresence>
        {formOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40"
              onClick={() => setFormOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={springSlideIn}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-2xl bg-background shadow-xl overflow-y-auto"
            >
              <div className="p-6">
                <RetailerProductForm
                  productId={editId ?? undefined}
                  onClose={() => setFormOpen(false)}
                  onSaved={() => { setFormOpen(false); fetchProducts() }}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {/* Desktop skeleton */}
      <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
        <div className="p-4 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 animate-pulse">
              <div className="size-5 rounded bg-muted" />
              <div className="size-12 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 bg-muted rounded" />
                <div className="h-3 w-24 bg-muted rounded" />
              </div>
              <div className="h-4 w-16 bg-muted rounded" />
              <div className="h-4 w-20 bg-muted rounded" />
              <div className="h-4 w-12 bg-muted rounded" />
              <div className="h-5 w-14 bg-muted rounded-full" />
              <div className="h-5 w-14 bg-muted rounded-full" />
              <div className="flex gap-1">
                {[...Array(5)].map((_, j) => (
                  <div key={j} className="size-8 rounded-lg bg-muted" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Mobile skeleton */}
      <div className="md:hidden space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border border-border bg-background p-4">
            <div className="flex items-start gap-3">
              <div className="size-12 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 bg-muted rounded" />
                <div className="h-3 w-1/3 bg-muted rounded" />
                <div className="h-3 w-1/2 bg-muted rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
