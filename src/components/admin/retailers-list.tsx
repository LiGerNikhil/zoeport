"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Store,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Ban,
  RotateCcw,
  Trash2,
  IndianRupee,
  Package,
  ShoppingCart,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { RetailerDetailPanel } from "./retailer-detail-panel"

interface RetailerUser {
  _id: string
  name: string
  email: string
  phone: string
}

interface Retailer {
  _id: string
  businessName: string
  gstNumber: string
  panNumber: string
  status: string
  city: string
  state: string
  commissionRate: number
  totalProducts: number
  totalRevenue: number
  createdAt: string
  user: RetailerUser | null
}

const STATUSES = ["", "pending", "under_review", "approved", "rejected", "suspended"] as const
const STATUS_LABELS: Record<string, string> = {
  "": "All",
  pending: "Pending",
  under_review: "Under Review",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
}
const STATUS_BADGE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  under_review: "bg-blue-100 text-blue-700 border-blue-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
  suspended: "bg-orange-100 text-orange-700 border-orange-200",
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function RetailersList() {
  const [retailers, setRetailers] = useState<Retailer[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("")
  const [error, setError] = useState("")
  const [updating, setUpdating] = useState<string | null>(null)
  const [selectedRetailerId, setSelectedRetailerId] = useState<string | null>(null)
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({})
  const [aggregateStats, setAggregateStats] = useState({ totalRevenue: 0, totalProducts: 0 })
  const [remarksModal, setRemarksModal] = useState<{
    retailerId: string
    action: "rejected" | "suspended"
  } | null>(null)
  const [remarks, setRemarks] = useState("")

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, statusFilter])

  const fetchRetailers = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams()
      if (debouncedSearch) params.set("search", debouncedSearch)
      if (statusFilter) params.set("status", statusFilter)
      params.set("page", String(page))
      params.set("limit", "10")

      const res = await fetch(`/api/admin/retailers?${params}`)
      if (!res.ok) throw new Error("Failed to fetch retailers")
      const data = await res.json()
      setRetailers(data.items)
      setTotal(data.total)
      setTotalPages(data.totalPages)
      setStatusCounts(data.statusCounts ?? {})
      if (data.aggregate) {
        setAggregateStats(data.aggregate)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load retailers")
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, statusFilter, page])

  useEffect(() => {
    fetchRetailers()
  }, [fetchRetailers])

  async function updateStatus(retailerId: string, status: string, remark?: string) {
    setUpdating(retailerId)
    try {
      const body: Record<string, string> = { status }
      if (remark) body.remarks = remark

      const res = await fetch(`/api/admin/retailers/${retailerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        const data = await res.json()
        setRetailers((prev) =>
          prev.map((r) =>
            r._id === retailerId ? { ...r, status: data.retailer.status } : r,
          ),
        )
        fetchRetailers()
      }
    } catch {
      /* silent */
    } finally {
      setUpdating(null)
    }
  }

  async function deleteRetailer(retailerId: string) {
    if (!confirm("Are you sure you want to delete this retailer?")) return
    setUpdating(retailerId)
    try {
      const res = await fetch(`/api/admin/retailers/${retailerId}?deactivateUser=true`, {
        method: "DELETE",
      })
      if (res.ok) {
        setRetailers((prev) => prev.filter((r) => r._id !== retailerId))
        setTotal((prev) => prev - 1)
        setSelectedRetailerId((prev) => (prev === retailerId ? null : prev))
      }
    } catch {
      /* silent */
    } finally {
      setUpdating(null)
    }
  }

  function openRemarksModal(retailerId: string, action: "rejected" | "suspended") {
    setRemarks("")
    setRemarksModal({ retailerId, action })
  }

  function confirmRemarks() {
    if (!remarksModal) return
    updateStatus(retailerId(), remarksModal.action, remarks)
    setRemarksModal(null)
  }

  function retailerId() {
    return remarksModal?.retailerId ?? ""
  }

  const tabCounts = STATUSES.filter((s) => s !== "").reduce(
    (acc, s) => {
      acc[s] = statusCounts[s] ?? 0
      return acc
    },
    {} as Record<string, number>,
  )
  const allCount = Object.values(tabCounts).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-4">
      {/* Header stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Store className="size-4.5 text-primary" />
          </div>
          <div>
            <p className="text-lg font-bold leading-none">{total}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Total Retailers</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-green-50">
            <CheckCircle className="size-4.5 text-green-600" />
          </div>
          <div>
            <p className="text-lg font-bold leading-none">{tabCounts["approved"] ?? 0}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Active</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-yellow-50">
            <Clock className="size-4.5 text-yellow-600" />
          </div>
          <div>
            <p className="text-lg font-bold leading-none">{tabCounts["pending"] ?? 0}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Pending</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50">
            <IndianRupee className="size-4.5 text-blue-600" />
          </div>
          <div>
            <p className="text-lg font-bold leading-none">{formatCurrency(aggregateStats.totalRevenue)}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Total Revenue</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
          <input
            type="text"
            placeholder="Search by business, GST, PAN, owner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-colors"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 whitespace-nowrap",
              statusFilter === s
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border bg-surface text-muted-foreground hover:bg-accent",
            )}
          >
            {STATUS_LABELS[s]}
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold min-w-[18px]",
                statusFilter === s
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {s === "" ? allCount : tabCounts[s] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {error}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {total} retailer{total !== 1 ? "s" : ""}
      </p>

      <div className="hidden md:block rounded-xl border border-border bg-surface shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/50">
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Business
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Owner
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Commission
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Products
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Revenue
                </th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div
                          className="h-4 bg-muted rounded animate-pulse"
                          style={{ width: `${40 + Math.random() * 40}%` }}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : retailers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16">
                    <EmptyState icon={Store} title="No retailers found" compact />
                  </td>
                </tr>
              ) : (
                retailers.map((r) => (
                  <tr key={r._id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {r.businessName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate max-w-[180px]">{r.businessName}</p>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {r.city}, {r.state}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium truncate">{r.user?.name ?? "—"}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{r.user?.email ?? ""}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{r.commissionRate}%</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{r.totalProducts}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatCurrency(r.totalRevenue)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold border",
                          STATUS_BADGE[r.status] ?? "bg-gray-100 text-gray-700 border-gray-200",
                        )}
                      >
                        {r.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedRetailerId(r._id)}
                          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                        >
                          <Eye className="size-3.5" />
                          View
                        </button>
                        {r.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateStatus(r._id, "approved")}
                              disabled={updating === r._id}
                              className="inline-flex items-center gap-1 text-xs text-green-600 hover:bg-green-50 rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                            >
                              <CheckCircle className="size-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => openRemarksModal(r._id, "rejected")}
                              disabled={updating === r._id}
                              className="inline-flex items-center gap-1 text-xs text-destructive hover:bg-destructive/5 rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                            >
                              <XCircle className="size-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        {r.status === "pending" || r.status === "under_review" ? null : null}
                        {r.status !== "under_review" && r.status !== "pending" && r.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(r._id, "under_review")}
                            disabled={updating === r._id}
                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:bg-blue-50 rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                          >
                            <RotateCcw className="size-3.5" />
                            Review
                          </button>
                        )}
                        {r.status === "approved" && (
                          <button
                            type="button"
                            onClick={() => openRemarksModal(r._id, "suspended")}
                            disabled={updating === r._id}
                            className="inline-flex items-center gap-1 text-xs text-orange-600 hover:bg-orange-50 rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                          >
                            <Ban className="size-3.5" />
                            Suspend
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteRetailer(r._id)}
                          disabled={updating === r._id}
                          className="inline-flex items-center gap-1 text-xs text-destructive hover:bg-destructive/5 rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border bg-surface p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-muted" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-48 bg-muted rounded" />
                </div>
              </div>
              <div className="h-6 w-20 bg-muted rounded-full" />
            </div>
          ))
        ) : retailers.length === 0 ? (
          <EmptyState icon={Store} title="No retailers found" compact />
        ) : (
          retailers.map((r) => (
            <motion.div
              key={r._id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {r.businessName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{r.businessName}</p>
                    <p className="text-xs text-muted-foreground truncate">{r.user?.name ?? "N/A"}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="font-mono">{r.gstNumber}</span>
                <span>{r.city}, {r.state}</span>
                <span>{formatDate(r.createdAt)}</span>
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Package className="size-3" />
                  {r.totalProducts} products
                </span>
                <span className="flex items-center gap-1">
                  <IndianRupee className="size-3" />
                  {formatCurrency(r.totalRevenue)}
                </span>
                <span>{r.commissionRate}% commission</span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium border",
                    STATUS_BADGE[r.status] ?? "bg-gray-50 text-gray-700 border-gray-200",
                  )}
                >
                  {r.status.replace("_", " ")}
                </span>

                <div className="ml-auto flex items-center gap-1">
                  {r.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateStatus(r._id, "approved")}
                        disabled={updating === r._id}
                        className="flex size-8 items-center justify-center rounded-lg border border-green-200 bg-green-50 transition-colors active:scale-95"
                      >
                        <CheckCircle className="size-4 text-green-600" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openRemarksModal(r._id, "rejected")}
                        disabled={updating === r._id}
                        className="flex size-8 items-center justify-center rounded-lg border border-border hover:bg-destructive/5 transition-colors active:scale-95"
                      >
                        <XCircle className="size-4 text-destructive" />
                      </button>
                    </>
                  )}
                  {r.status === "approved" && (
                    <button
                      type="button"
                      onClick={() => openRemarksModal(r._id, "suspended")}
                      disabled={updating === r._id}
                      className="flex size-8 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 transition-colors active:scale-95"
                    >
                      <Ban className="size-4 text-orange-600" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedRetailerId(r._id)}
                    className="flex size-8 items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors active:scale-95"
                  >
                    <Eye className="size-4 text-muted-foreground" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRetailer(r._id)}
                    disabled={updating === r._id}
                    className="flex size-8 items-center justify-center rounded-lg border border-border hover:bg-destructive/5 transition-colors active:scale-95"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const start = Math.max(1, Math.min(page - 2, totalPages - 4))
              const num = start + i
              if (num > totalPages) return null
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg text-xs font-medium transition-colors",
                    num === page
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border hover:bg-accent",
                  )}
                >
                  {num}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      <RetailerDetailPanel
        retailerId={selectedRetailerId}
        onClose={() => setSelectedRetailerId(null)}
        onUpdate={fetchRetailers}
      />

      <AnimatePresence>
        {remarksModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-black/30"
              onClick={() => setRemarksModal(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            >
              <div className="w-full max-w-md rounded-2xl border border-border bg-background p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-bold">
                  {remarksModal.action === "rejected" ? "Reject" : "Suspend"} Retailer
                </h3>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter remarks (required)..."
                  className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-primary/50 transition-colors resize-none h-24"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRemarksModal(null)}
                    className="rounded-xl px-4 py-2 text-xs font-medium border border-border hover:bg-accent transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmRemarks}
                    disabled={!remarks.trim()}
                    className={cn(
                      "rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors active:scale-95 disabled:opacity-40",
                      remarksModal.action === "rejected"
                        ? "bg-destructive hover:bg-destructive/90"
                        : "bg-orange-500 hover:bg-orange-600",
                    )}
                  >
                    {remarksModal.action === "rejected" ? "Reject" : "Suspend"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
