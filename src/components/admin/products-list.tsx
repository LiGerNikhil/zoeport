"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Plus, ChevronLeft, ChevronRight, Package, Pencil, Check, X, AlertCircle, Inbox } from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ProductForm } from "./product-form"
import { springSlideIn } from "@/lib/motion"

interface ProductItem {
  _id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  stock: number
  isActive: boolean
  isFeatured: boolean
  sku: string
  images: string[]
  category: { _id: string; name: string } | null
  createdAt: string
}

type SortField = "name" | "price" | "stock" | "createdAt"
type SortDir = "asc" | "desc"

export function ProductsList() {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [editingStock, setEditingStock] = useState<string | null>(null)
  const [stockValue, setStockValue] = useState("")
  const [sortField, setSortField] = useState<SortField>("createdAt")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const stockInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        sort: sortField,
        dir: sortDir,
      })
      if (debouncedSearch) params.set("search", debouncedSearch)

      const res = await fetch(`/api/admin/products?${params}`)
      if (res.ok) {
        const data = await res.json()
        setProducts(data.products ?? [])
        setTotal(data.total ?? 0)
        setTotalPages(data.totalPages ?? 1)
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch, sortField, sortDir])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  function openAdd() {
    setEditId(null)
    setFormOpen(true)
  }

  function openEdit(id: string) {
    setEditId(id)
    setFormOpen(true)
  }

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("desc")
    }
  }

  function startEditStock(product: ProductItem) {
    setEditingStock(product._id)
    setStockValue(String(product.stock))
    setTimeout(() => stockInputRef.current?.focus(), 50)
  }

  async function saveStock(id: string) {
    const val = parseInt(stockValue, 10)
    if (isNaN(val) || val < 0) return
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: val }),
      })
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p._id === id ? { ...p, stock: val } : p)),
        )
      }
    } catch {
      /* silent */
    }
    setEditingStock(null)
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null
    return (
      <span className="ml-1 text-[10px]">{sortDir === "asc" ? "▲" : "▼"}</span>
    )
  }

  return (
    <div className="space-y-4">
      {/* ── Header: search + add ── */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary transition-colors"
            placeholder="Search products…"
          />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add</span>
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        {total} product{total !== 1 ? "s" : ""}
        {debouncedSearch && ` matching "${debouncedSearch}"`}
      </p>

      {/* ── Desktop table ── */}
      <div className="hidden md:block rounded-xl border border-border bg-surface shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary">
                <th
                  className="text-left px-4 py-3 text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none"
                  onClick={() => toggleSort("name")}
                >
                  Product <SortIcon field="name" />
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Category</th>
                <th
                  className="text-right px-4 py-3 text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none"
                  onClick={() => toggleSort("price")}
                >
                  Price <SortIcon field="price" />
                </th>
                <th
                  className="text-right px-4 py-3 text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none"
                  onClick={() => toggleSort("stock")}
                >
                  Stock <SortIcon field="stock" />
                </th>
                <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                <th className="w-10 px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8">
                    <EmptyState icon={Inbox} title="No products found" compact />
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-surface-secondary transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-9 shrink-0 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center overflow-hidden">
                          {p.images[0] ? (
                            <img src={p.images[0]} alt="" className="size-full object-cover" />
                          ) : (
                            <Package className="size-4 text-primary/30" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate max-w-[200px]">{p.name}</p>
                          {p.sku && (
                            <p className="text-[10px] text-muted-foreground">{p.sku}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {p.category?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatCurrency(p.price)}
                      {p.comparePrice && (
                        <span className="ml-1.5 text-[10px] text-muted-foreground line-through">
                          {formatCurrency(p.comparePrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {editingStock === p._id ? (
                        <div className="flex items-center justify-end gap-1">
                          <input
                            ref={stockInputRef}
                            type="number"
                            min="0"
                            value={stockValue}
                            onChange={(e) => setStockValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveStock(p._id)
                              if (e.key === "Escape") setEditingStock(null)
                            }}
                            className="w-16 rounded border border-border px-2 py-1 text-xs text-right outline-none focus:border-primary"
                          />
                      <button
                        type="button"
                        onClick={() => saveStock(p._id)}
                        className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded hover:bg-accent text-success"
                      >
                        <Check className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStock(null)}
                        className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded hover:bg-accent text-muted-foreground"
                      >
                        <X className="size-4" />
                      </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEditStock(p)}
                          className={cn(
                            "min-w-[3rem] rounded-md px-2 py-1 text-xs font-medium hover:bg-accent transition-colors text-right",
                            p.stock === 0
                              ? "text-destructive"
                              : p.stock <= 5
                                ? "text-warning"
                                : "text-foreground",
                          )}
                        >
                          {p.stock}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!p.isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700">
                          <AlertCircle className="size-3" />
                          Inactive
                        </span>
                      )}
                      {p.isActive && p.isFeatured && (
                        <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                          Featured
                        </span>
                      )}
                      {p.isActive && !p.isFeatured && (
                        <span className="text-[10px] text-muted-foreground">Active</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openEdit(p._id)}
                        className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-lg hover:bg-accent text-muted-foreground active:scale-90 transition-all"
                        aria-label="Edit product"
                      >
                        <Pencil className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Mobile cards ── */}
      <div className="md:hidden space-y-3">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border p-4 space-y-2">
              <div className="flex gap-3">
                <div className="size-12 rounded-lg bg-muted" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-2/3 bg-muted rounded" />
                  <div className="h-3 w-1/3 bg-muted rounded" />
                </div>
              </div>
              <div className="flex justify-between">
                <div className="h-3 w-16 bg-muted rounded" />
                <div className="h-5 w-12 bg-muted rounded-full" />
              </div>
            </div>
          ))
        ) : products.length === 0 ? (
          <EmptyState icon={Inbox} title="No products found" compact />
        ) : (
          <AnimatePresence mode="popLayout">
            {products.map((p) => (
              <motion.div
                key={p._id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="rounded-xl border border-border bg-surface p-4 space-y-2 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="size-12 shrink-0 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center overflow-hidden">
                    {p.images[0] ? (
                      <img src={p.images[0]} alt="" className="size-full object-cover" />
                    ) : (
                      <Package className="size-5 text-primary/30" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold truncate">{p.name}</p>
                      <button
                        type="button"
                        onClick={() => openEdit(p._id)}
                        className="flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-all"
                      >
                        <Pencil className="size-4 text-muted-foreground" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {p.category?.name ?? "—"} {p.sku ? `· ${p.sku}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-bold">{formatCurrency(p.price)}</span>
                    {p.comparePrice && (
                      <span className="ml-1.5 text-xs text-muted-foreground line-through">
                        {formatCurrency(p.comparePrice)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {p.stock === 0 ? (
                      <span className="text-xs font-medium text-destructive">Out of stock</span>
                    ) : p.stock <= 5 ? (
                      <span className="text-xs font-medium text-warning">{p.stock} left</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">{p.stock} in stock</span>
                    )}
                    {!p.isActive && (
                      <span className="text-[10px] text-destructive">Inactive</span>
                    )}
                  </div>
                </div>

                {/* Inline stock edit on mobile */}
                {editingStock === p._id ? (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs text-muted-foreground">Stock:</span>
                    <input
                      type="number"
                      min="0"
                      value={stockValue}
                      onChange={(e) => setStockValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveStock(p._id)
                        if (e.key === "Escape") setEditingStock(null)
                      }}
                      className="w-16 rounded border border-border px-2 py-1 text-xs text-center outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => saveStock(p._id)}
                      className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded hover:bg-accent text-success"
                    >
                      <Check className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingStock(null)}
                      className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded hover:bg-accent text-muted-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEditStock(p)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground pt-1"
                  >
                    <Package className="size-3" />
                    Tap to update stock
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="flex items-center gap-1 rounded-lg border border-border px-4 py-2.5 text-xs font-medium hover:bg-accent disabled:opacity-30 active:scale-[0.97] transition-all"
          >
            <ChevronLeft className="size-3.5" />
            Prev
          </button>
          <span className="text-xs text-muted-foreground">
            {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="flex items-center gap-1 rounded-lg border border-border px-4 py-2.5 text-xs font-medium hover:bg-accent disabled:opacity-30 active:scale-[0.97] transition-all"
          >
            Next
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      )}

      {/* ── Add/Edit modal drawer ── */}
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
              className="fixed right-0 top-0 z-50 h-full w-full max-w-lg bg-background shadow-xl overflow-y-auto safe-padding-y"
            >
              <div className="p-5">
                <ProductForm
                  editId={editId ?? undefined}
                  onClose={() => setFormOpen(false)}
                  onSaved={fetchProducts}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
