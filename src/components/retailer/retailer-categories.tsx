"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Grid3X3, CheckCircle, Clock, Loader2, Plus, X, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"

interface CategoryItem {
  _id: string
  name: string
  slug: string
  image?: string | null
}

interface RetailerCategoryEntry {
  _id: string
  category: CategoryItem | null
  status: "approved" | "pending" | "rejected"
  requestedAt: string
  approvedAt?: string | null
}

export function RetailerCategories() {
  const [myCategories, setMyCategories] = useState<RetailerCategoryEntry[]>([])
  const [allCategories, setAllCategories] = useState<CategoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedNew, setSelectedNew] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState("")

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [myRes, allRes] = await Promise.all([
        fetch("/api/retailer/categories"),
        fetch("/api/categories"),
      ])
      if (!myRes.ok) throw new Error("Failed to fetch your categories")
      if (!allRes.ok) throw new Error("Failed to fetch all categories")
      const [myData, allData] = await Promise.all([myRes.json(), allRes.json()])
      setMyCategories(myData)
      setAllCategories(allData?.categories ?? allData ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const approvedIds = new Set(
    myCategories.filter((c) => c.status === "approved").map((c) => c.category?._id).filter(Boolean),
  )
  const pendingIds = new Set(
    myCategories.filter((c) => c.status === "pending").map((c) => c.category?._id).filter(Boolean),
  )
  const rejectedIds = new Set(
    myCategories.filter((c) => c.status === "rejected").map((c) => c.category?._id).filter(Boolean),
  )

  const availableCategories = allCategories.filter((c) => !approvedIds.has(c._id))

  function toggleSelect(id: string) {
    setSelectedNew((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  async function requestCategories() {
    if (selectedNew.length === 0) return
    setSaving(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch("/api/retailer/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryIds: selectedNew }),
      })
      if (!res.ok) throw new Error("Failed to request categories")
      setSuccess("Category requests submitted for admin approval")
      setSelectedNew([])
      await fetchData()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to request categories")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-7 w-48 bg-muted animate-pulse rounded" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold">My Categories</h1>
        <p className="text-sm text-muted-foreground">
          Categories you're approved to sell in
        </p>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900/30 dark:bg-green-900/10 dark:text-green-400">
          <CheckCircle className="size-4 shrink-0" />
          {success}
        </div>
      )}

      {/* Approved Categories */}
      <section>
        <h2 className="text-sm font-semibold text-muted-foreground mb-3">
          Approved ({myCategories.filter((c) => c.status === "approved").length})
        </h2>
        {myCategories.filter((c) => c.status === "approved").length === 0 ? (
          <EmptyState
            icon={Grid3X3}
            title="No approved categories yet"
            description="Request categories below to start selling"
            compact
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {myCategories
              .filter((c) => c.status === "approved")
              .map((entry) => (
                <div
                  key={entry._id}
                  className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50/50 dark:border-green-900/30 dark:bg-green-900/5 p-4"
                >
                  <CheckCircle className="size-5 text-green-600 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{entry.category?.name ?? "Unknown"}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Approved {entry.approvedAt ? new Date(entry.approvedAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Pending/Rejected Categories */}
      {(myCategories.filter((c) => c.status === "pending").length > 0 ||
        myCategories.filter((c) => c.status === "rejected").length > 0) && (
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">
            Requests
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {myCategories
              .filter((c) => c.status !== "approved")
              .map((entry) => (
                <div
                  key={entry._id}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4",
                    entry.status === "pending" &&
                      "border-amber-200 bg-amber-50/50 dark:border-amber-900/30 dark:bg-amber-900/5",
                    entry.status === "rejected" &&
                      "border-red-200 bg-red-50/50 dark:border-red-900/30 dark:bg-red-900/5",
                  )}
                >
                  {entry.status === "pending" ? (
                    <Clock className="size-5 text-amber-600 shrink-0" />
                  ) : (
                    <X className="size-5 text-red-600 shrink-0" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{entry.category?.name ?? "Unknown"}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{entry.status}</p>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Request New Categories */}
      <section className="rounded-xl border border-border bg-background p-5">
        <h2 className="text-sm font-semibold mb-1">Request New Categories</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Select categories you'd like to sell in. Admin will review your request.
        </p>

        {availableCategories.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
            <CheckCircle className="size-4 text-green-600" />
            You have access to all available categories
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
              {availableCategories.map((cat) => {
                const isPending = pendingIds.has(cat._id)
                const isRejected = rejectedIds.has(cat._id)
                const isSelected = selectedNew.includes(cat._id)
                const disabled = isPending || isRejected

                return (
                  <button
                    key={cat._id}
                    type="button"
                    disabled={disabled}
                    onClick={() => !disabled && toggleSelect(cat._id)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all min-h-[44px]",
                      isSelected
                        ? "border-primary bg-primary/5 text-primary"
                        : isPending
                          ? "border-amber-200 bg-amber-50/50 text-amber-700 dark:border-amber-900/30 dark:bg-amber-900/10 dark:text-amber-400 cursor-not-allowed"
                          : isRejected
                            ? "border-red-200 bg-red-50/50 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400 cursor-not-allowed"
                            : "border-border text-foreground hover:border-primary/50 hover:bg-accent",
                    )}
                  >
                    {isSelected ? (
                      <CheckCircle className="size-4 shrink-0" />
                    ) : isPending ? (
                      <Clock className="size-4 shrink-0" />
                    ) : isRejected ? (
                      <AlertCircle className="size-4 shrink-0" />
                    ) : (
                      <Plus className="size-4 shrink-0 text-muted-foreground" />
                    )}
                    <span className="truncate">{cat.name}</span>
                    {isPending && (
                      <span className="ml-auto text-[10px] text-amber-600">Pending</span>
                    )}
                    {isRejected && (
                      <span className="ml-auto text-[10px] text-red-600">Rejected</span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={requestCategories}
                disabled={selectedNew.length === 0 || saving}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-all",
                  "hover:bg-primary/90 active:scale-[0.97]",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                )}
              >
                {saving && <Loader2 className="size-4 animate-spin" />}
                Request Approval ({selectedNew.length})
              </button>
              {selectedNew.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedNew([])}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear selection
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
