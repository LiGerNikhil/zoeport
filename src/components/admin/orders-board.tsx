"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Package,
  ChevronRight,
  Clock,
  MapPin,
  IndianRupee,
  Inbox,
  Eye,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { springStiff } from "@/lib/motion"
import { OrderDetailPanel } from "./order-detail-panel"

/* ── Types ── */

interface OrderUser {
  _id: string
  name: string
  email: string
}

interface OrderItem {
  _id: string
  orderNumber: string
  orderStatus: string
  paymentStatus: string
  itemCount: number
  total: number
  user: OrderUser | null
  deliverySlot: { date: string; time: string } | null
  createdAt: string
}

interface Column {
  key: string
  label: string
  orders: OrderItem[]
}

const ALL_COLUMNS: { key: string; label: string }[] = [
  { key: "confirmed", label: "Placed" },
  { key: "processing", label: "Packing" },
  { key: "shipped", label: "Dispatched" },
  { key: "delivered", label: "Delivered" },
]

const NEXT_STATUS: Record<string, string | null> = {
  confirmed: "processing",
  processing: "shipped",
  shipped: "delivered",
  delivered: null,
}

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-blue-100 text-blue-700 border-blue-200",
  processing: "bg-purple-100 text-purple-700 border-purple-200",
  shipped: "bg-cyan-100 text-cyan-700 border-cyan-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

/* ── Order Card ── */

function OrderCard({
  order,
  onAdvance,
  advancing,
  onSelect,
}: {
  order: OrderItem
  onAdvance: (id: string, status: string) => void
  advancing: string | null
  onSelect?: (id: string) => void
}) {
  const next = NEXT_STATUS[order.orderStatus]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -8 }}
      className="rounded-xl border border-border bg-surface p-3.5 space-y-2 shadow-sm cursor-pointer hover:border-primary/30 transition-colors"
      onClick={() => onSelect?.(order._id)}
    >
      {/* Header: order number + status */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{order.orderNumber}</p>
          {order.user && (
            <p className="text-[10px] text-muted-foreground truncate">
              {order.user.name}
            </p>
          )}
        </div>
        <motion.button
          type="button"
          onClick={() => onAdvance(order._id, order.orderStatus)}
          disabled={!next || advancing === order._id}
          whileTap={{ scale: 0.92 }}
          className={cn(
            "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-all",
            next
              ? "border-primary/30 text-primary hover:bg-primary/5"
              : "border-border/50 text-muted-foreground/50 cursor-not-allowed",
            advancing === order._id && "opacity-50",
          )}
        >
          {advancing === order._id
            ? "…"
            : next
              ? NEXT_STATUS_LABEL[order.orderStatus] ?? "→"
              : "Done"}
        </motion.button>
      </div>

      {/* Details */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Package className="size-3" />
          {order.itemCount} item{order.itemCount !== 1 ? "s" : ""}
        </span>
        <span className="flex items-center gap-1">
          <IndianRupee className="size-3" />
          {formatCurrency(order.total)}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="size-3" />
          {formatDate(order.createdAt)}
        </span>
      </div>
    </motion.div>
  )
}

const NEXT_STATUS_LABEL: Record<string, string> = {
  confirmed: "Pack",
  processing: "Dispatch",
  shipped: "Deliver",
}

/* ── Column (desktop) ── */

function KanbanColumn({
  column,
  onAdvance,
  advancing,
  onSelect,
}: {
  column: Column
  onAdvance: (id: string, status: string) => void
  advancing: string | null
  onSelect?: (id: string) => void
}) {
  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-surface-secondary/50 shadow-sm">
      {/* Column header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <span
          className={cn(
            "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold border",
            STATUS_COLORS[column.key] ?? "bg-muted text-muted-foreground",
          )}
        >
          {column.label}
        </span>
        <span className="text-xs text-muted-foreground font-medium">
          {column.orders.length}
        </span>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto space-y-2 p-3 min-h-[60vh] max-h-[70vh]">
        <AnimatePresence mode="popLayout">
          {column.orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32">
              <EmptyState
                icon={Inbox}
                title="No orders"
                compact
              />
            </div>
          ) : (
              column.orders.map((order) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    onAdvance={onAdvance}
                    advancing={advancing}
                    onSelect={onSelect}
                  />
                ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ── Main Board ── */

export function OrdersBoard() {
  const [columns, setColumns] = useState<Column[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const [advancing, setAdvancing] = useState<string | null>(null)
  const [direction, setDirection] = useState(0)
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const dragStartX = useRef(0)

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders")
      if (res.ok) {
        const data = await res.json()
        setColumns(data.columns ?? [])
        setTotal(data.total ?? 0)
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
    const id = setInterval(fetchOrders, 15_000)
    return () => clearInterval(id)
  }, [fetchOrders])

  async function handleAdvance(orderId: string, currentStatus: string) {
    const next = NEXT_STATUS[currentStatus]
    if (!next) return

    setAdvancing(orderId)

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: next }),
      })

      if (res.ok) {
        setColumns((prev) => {
          const updated = prev.map((col) => ({
            ...col,
            orders: col.orders.filter((o) => o._id !== orderId),
          }))

          const targetCol = updated.find((c) => c.key === next)
          if (targetCol) {
            const moved = prev
              .flatMap((c) => c.orders)
              .find((o) => o._id === orderId)
            if (moved) {
              targetCol.orders = [
                { ...moved, orderStatus: next },
                ...targetCol.orders,
              ]
            }
          }

          return updated
        })
      }
    } catch {
      /* silent */
    } finally {
      setAdvancing(null)
    }
  }

  function switchTab(index: number) {
    setDirection(index > activeTab ? 1 : -1)
    setActiveTab(index)
  }

  const currentColumn = columns[activeTab]
  const totalOrders = columns.reduce((s, c) => s + c.orders.length, 0)

  /* ── Render ── */

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {totalOrders} order{totalOrders !== 1 ? "s" : ""}
        </p>
      </div>

      {/* ── Desktop: 4-column kanban ── */}
      <div className="hidden md:flex gap-4 overflow-x-auto pb-4">
        {loading
          ? ALL_COLUMNS.map((col) => (
              <div
                key={col.key}
                className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-surface-secondary/50"
              >
                <div className="px-4 py-3 border-b border-border">
                  <div className="h-5 w-20 bg-muted rounded animate-pulse" />
                </div>
                <div className="p-3 space-y-2">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="animate-pulse rounded-xl border border-border p-3.5 space-y-2"
                    >
                      <div className="h-4 w-2/3 bg-muted rounded" />
                      <div className="h-3 w-1/2 bg-muted rounded" />
                      <div className="h-3 w-1/3 bg-muted rounded" />
                    </div>
                  ))}
                </div>
              </div>
            ))
          : columns.map((col) => (
              <KanbanColumn
                key={col.key}
                column={col}
                onAdvance={handleAdvance}
                advancing={advancing}
                onSelect={setSelectedOrder}
              />
            ))}
      </div>

      {/* ── Mobile: tab bar + cards ── */}
      <div className="md:hidden space-y-3">
        {/* Tab bar */}
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
          {ALL_COLUMNS.map((col, i) => {
            const ordersInCol = columns.find((c) => c.key === col.key)?.orders ?? []
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => switchTab(i)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all active:scale-95",
                  activeTab === i
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-surface text-muted-foreground hover:bg-accent",
                )}
              >
                <span>{col.label}</span>
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-[10px] font-bold",
                    activeTab === i
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground",
                  )}
                >
                  {ordersInCol.length}
                </span>
              </button>
            )
          })}
        </div>

        {/* Swipeable content */}
        <div
          ref={contentRef}
          className="overflow-hidden"
          onMouseDown={(e) => { dragStartX.current = e.clientX }}
          onMouseUp={(e) => {
            const diff = e.clientX - dragStartX.current
            if (Math.abs(diff) > 50) {
              if (diff < 0 && activeTab < ALL_COLUMNS.length - 1) switchTab(activeTab + 1)
              if (diff > 0 && activeTab > 0) switchTab(activeTab - 1)
            }
          }}
          onTouchStart={(e) => { dragStartX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            const diff = e.changedTouches[0].clientX - dragStartX.current
            if (Math.abs(diff) > 50) {
              if (diff < 0 && activeTab < ALL_COLUMNS.length - 1) switchTab(activeTab + 1)
              if (diff > 0 && activeTab > 0) switchTab(activeTab - 1)
            }
          }}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeTab}
              custom={direction}
              variants={{
                enter: (dir: number) => ({ x: dir > 0 ? 120 : -120, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (dir: number) => ({ x: dir > 0 ? -120 : 120, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={springStiff}
              className="space-y-2"
            >
              {loading ? (
                [1, 2].map((i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-xl border border-border p-4 space-y-2"
                  >
                    <div className="h-4 w-2/3 bg-muted rounded" />
                    <div className="h-3 w-1/2 bg-muted rounded" />
                  </div>
                ))
              ) : currentColumn && currentColumn.orders.length > 0 ? (
                <AnimatePresence mode="popLayout">
                  {currentColumn.orders.map((order) => (
                    <OrderCard
                      key={order._id}
                      order={order}
                      onAdvance={handleAdvance}
                      advancing={advancing}
                      onSelect={setSelectedOrder}
                    />
                  ))}
                </AnimatePresence>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-sm text-muted-foreground/60">
                  <Package className="size-8 mb-2 opacity-30" />
                  No orders in {ALL_COLUMNS[activeTab]?.label ?? "this column"}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Order detail panel */}
      <OrderDetailPanel
        orderId={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={(orderId, newStatus) => {
          setColumns((prev) => {
            const updated = prev.map((col) => ({
              ...col,
              orders: col.orders.filter((o) => o._id !== orderId),
            }))
            const targetCol = updated.find((c) => c.key === newStatus)
            if (targetCol) {
              const moved = prev
                .flatMap((c) => c.orders)
                .find((o) => o._id === orderId)
              if (moved) {
                targetCol.orders = [
                  { ...moved, orderStatus: newStatus },
                  ...targetCol.orders,
                ]
              }
            }
            return updated
          })
        }}
      />
    </div>
  )
}
