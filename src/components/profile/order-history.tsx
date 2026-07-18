"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Package, ChevronRight, Clock, CheckCircle2, Truck, XCircle, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { EmptyState } from "@/components/ui/empty-state"
import { formatCurrency } from "@/lib/utils"

interface OrderSummary {
  _id: string
  orderNumber: string
  orderStatus: string
  paymentStatus: string
  itemCount: number
  total: number
  deliverySlot: { date: string; time: string } | null
  createdAt: string
}

const STATUS_STYLES: Record<string, { label: string; color: string; icon: typeof Package }> = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-700", icon: CheckCircle2 },
  processing: { label: "Processing", color: "bg-purple-100 text-purple-700", icon: Package },
  shipped: { label: "Shipped", color: "bg-cyan-100 text-cyan-700", icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700", icon: XCircle },
}

function getStatusChip(status: string) {
  return STATUS_STYLES[status] ?? STATUS_STYLES.pending
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function OrderHistory() {
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchOrders = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/orders?page=${p}&limit=10`)
      if (res.ok) {
        const data = await res.json()
        setOrders(data.orders ?? [])
        setTotalPages(data.totalPages ?? 1)
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders(page)
  }, [page, fetchOrders])

  if (loading && orders.length === 0) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse rounded-xl border border-border p-4 space-y-2">
            <div className="flex justify-between">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-5 w-20 bg-muted rounded-full" />
            </div>
            <div className="h-3 w-32 bg-muted rounded" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (!loading && orders.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No orders yet"
        description="Your order history will appear here"
        action={{ label: "Start shopping", href: "/" }}
      />
    )
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {orders.map((order) => {
          const chip = getStatusChip(order.orderStatus)
          const ChipIcon = chip.icon
          return (
            <motion.div
              key={order._id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Link
                href={`/orders/${order._id}/track`}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm active:scale-[0.98] transition-transform"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Package className="size-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">
                      {order.orderNumber}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${chip.color}`}
                    >
                      <ChipIcon className="size-3" />
                      {chip.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {order.itemCount} item{order.itemCount !== 1 ? "s" : ""} · {formatCurrency(order.total!)}
                  </p>
                  <p className="text-[10px] text-muted-foreground/60">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground/40" />
              </Link>
            </motion.div>
          )
        })}
      </AnimatePresence>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-border px-4 py-2.5 text-xs font-medium hover:bg-accent disabled:opacity-30 active:scale-[0.97] transition-all"
          >
            Previous
          </button>
          <span className="flex items-center text-xs text-muted-foreground">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-border px-4 py-2.5 text-xs font-medium hover:bg-accent disabled:opacity-30 active:scale-[0.97] transition-all"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
