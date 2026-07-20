"use client"

import { useState, useEffect, useCallback } from "react"
import {
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Eye,
  PackageCheck,
  X,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Clock,
  CheckCircle2,
  Package,
  Truck,
  CircleDashed,
  AlertCircle,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"

interface OrderItem {
  name: string
  price: number
  quantity: number
  image?: string
}

interface OrderDetail {
  _id: string
  orderNumber: string
  orderStatus: string
  paymentStatus: string
  paymentMethod?: string
  itemCount: number
  subtotal: number
  tax: number
  shipping: number
  total: number
  user?: { name: string; email: string; phone?: string }
  shippingAddress?: {
    fullName?: string
    phone?: string
    street?: string
    city?: string
    state?: string
    pincode?: string
  }
  items?: OrderItem[]
  createdAt: string
  updatedAt: string
  timeline?: { status: string; date: string }[]
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  processing: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  shipped: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

const TIMELINE_ICONS: Record<string, typeof Clock> = {
  pending: Clock,
  confirmed: CheckCircle2,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: AlertCircle,
}

const STATUS_TABS = ["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]

const TAB_LABELS: Record<string, string> = {
  all: "All",
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

export function RetailerOrdersList() {
  const [orders, setOrders] = useState<OrderDetail[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
        status: statusFilter,
      })
      const res = await fetch(`/api/retailer/orders?${params}`)
      if (!res.ok) throw new Error("Failed to fetch orders")
      const data = await res.json()
      setOrders(data.orders ?? [])
      setTotal(data.total ?? 0)
      setTotalPages(data.totalPages ?? 1)
    } catch {
      setError("Failed to load orders")
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  useEffect(() => {
    if (!selectedOrder) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedOrder(null)
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [selectedOrder])

  async function handleMarkPacked(orderId: string) {
    setUpdatingId(orderId)
    try {
      const res = await fetch(`/api/retailer/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: "processing" }),
      })
      if (res.ok) {
        fetchOrders()
        if (selectedOrder?._id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: "processing" } : null))
        }
      }
    } catch {
      /* silent */
    } finally {
      setUpdatingId(null)
    }
  }

  async function openDetail(order: OrderDetail) {
    setSelectedOrder(order)
    setDetailLoading(true)
    try {
      const res = await fetch(`/api/retailer/orders/${order._id}`)
      if (res.ok) {
        const data = await res.json()
        setSelectedOrder(data.order ?? data)
      }
    } catch {
      /* use list data */
    } finally {
      setDetailLoading(false)
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  function formatDateTime(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const canPack = (status: string) => status === "pending" || status === "confirmed"

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold">Orders</h1>
        <p className="text-sm text-muted-foreground">{total} orders</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Status tabs */}
      <div className="flex gap-1 rounded-xl border border-border bg-background p-1 overflow-x-auto">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => { setStatusFilter(tab); setPage(1) }}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap",
              statusFilter === tab
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent",
            )}
          >
            {TAB_LABELS[tab] ?? tab}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders found"
          description={statusFilter !== "all" ? "Try a different filter" : "Orders will appear here once customers place them"}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Order</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Customer</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Items</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Total</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Payment</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Date</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openDetail(order)}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        {order.orderNumber}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm">{order.user?.name ?? "Customer"}</td>
                    <td className="px-4 py-3 text-sm">{order.itemCount}</td>
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                        STATUS_COLORS[order.orderStatus] ?? "bg-muted text-muted-foreground",
                      )}>
                        {order.orderStatus === "processing" ? "Packed" : order.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground capitalize">{order.paymentMethod ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openDetail(order)}
                          className="inline-flex items-center gap-1 rounded-lg bg-muted/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
                          title="View Details"
                        >
                          <Eye className="size-3.5" />
                          View
                        </button>
                        {canPack(order.orderStatus) && (
                          <button
                            type="button"
                            onClick={() => handleMarkPacked(order._id)}
                            disabled={updatingId === order._id}
                            className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                            title="Mark as Packed"
                          >
                            <PackageCheck className="size-3.5" />
                            Pack
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {orders.map((order) => (
              <button
                key={order._id}
                type="button"
                onClick={() => openDetail(order)}
                className="w-full text-left rounded-xl border border-border bg-background p-4 active:bg-muted/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-medium text-primary">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">{order.user?.name ?? "Customer"}</p>
                  </div>
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                    STATUS_COLORS[order.orderStatus] ?? "bg-muted text-muted-foreground",
                  )}>
                    {order.orderStatus === "processing" ? "Packed" : order.orderStatus}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{order.itemCount} items · {formatDate(order.createdAt)}</span>
                  <span className="text-sm font-semibold text-foreground">{formatCurrency(order.total)}</span>
                </div>
                {canPack(order.orderStatus) && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={(e) => { e.stopPropagation(); handleMarkPacked(order._id) }}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); handleMarkPacked(order._id) } }}
                    className={cn(
                      "mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/20 transition-colors w-full justify-center",
                      updatingId === order._id && "opacity-50 pointer-events-none",
                    )}
                  >
                    <PackageCheck className="size-3.5" />
                    Mark as Packed
                  </div>
                )}
              </button>
            ))}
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

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedOrder(null)} />
          <div className="relative w-full max-w-lg bg-background shadow-xl overflow-y-auto animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-4">
              <div>
                <h2 className="text-sm font-bold">{selectedOrder.orderNumber}</h2>
                <p className="text-xs text-muted-foreground">Order Details</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="flex size-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            {detailLoading ? (
              <div className="p-5 space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="p-5 space-y-6">
                {/* Status + Date */}
                <div className="flex items-center justify-between">
                  <span className={cn(
                    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
                    STATUS_COLORS[selectedOrder.orderStatus] ?? "bg-muted text-muted-foreground",
                  )}>
                    {selectedOrder.orderStatus === "processing" ? "Packed" : selectedOrder.orderStatus}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDate(selectedOrder.createdAt)}</span>
                </div>

                {/* Customer Info */}
                <div className="rounded-xl border border-border p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</h3>
                  <div className="space-y-2">
                    {selectedOrder.user?.name && (
                      <div className="flex items-center gap-2 text-sm">
                        <User className="size-3.5 text-muted-foreground shrink-0" />
                        {selectedOrder.user.name}
                      </div>
                    )}
                    {selectedOrder.user?.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="size-3.5 text-muted-foreground shrink-0" />
                        {selectedOrder.user.email}
                      </div>
                    )}
                    {(selectedOrder.user as any)?.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="size-3.5 text-muted-foreground shrink-0" />
                        {(selectedOrder.user as any).phone}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items Table */}
                {selectedOrder.items && selectedOrder.items.length > 0 && (
                  <div className="rounded-xl border border-border overflow-hidden">
                    <div className="bg-muted/50 px-4 py-2.5 border-b border-border">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Items</h3>
                    </div>
                    <div className="divide-y divide-border">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 px-4 py-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="size-10 rounded-lg object-cover border border-border shrink-0"
                            />
                          ) : (
                            <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                              <Package className="size-4 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{item.name}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-medium">{formatCurrency(item.price * item.quantity)}</p>
                            <p className="text-[10px] text-muted-foreground">{formatCurrency(item.price)} each</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment Info */}
                <div className="rounded-xl border border-border p-4 space-y-2">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Payment</h3>
                  <div className="flex items-center gap-2 text-sm">
                    <CreditCard className="size-3.5 text-muted-foreground" />
                    <span className="capitalize">{selectedOrder.paymentMethod ?? "N/A"}</span>
                    <span className="text-muted-foreground">·</span>
                    <span className="capitalize text-xs">{selectedOrder.paymentStatus}</span>
                  </div>
                  <div className="space-y-1 pt-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.tax > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tax</span>
                        <span>{formatCurrency(selectedOrder.tax)}</span>
                      </div>
                    )}
                    {selectedOrder.shipping > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span>{formatCurrency(selectedOrder.shipping)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold pt-1 border-t border-border">
                      <span>Total</span>
                      <span>{formatCurrency(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                {selectedOrder.shippingAddress && (
                  <div className="rounded-xl border border-border p-4 space-y-2">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shipping Address</h3>
                    <div className="flex gap-2 text-sm text-muted-foreground">
                      <MapPin className="size-3.5 mt-0.5 shrink-0" />
                      <div>
                        {selectedOrder.shippingAddress.fullName && <p className="text-foreground font-medium">{selectedOrder.shippingAddress.fullName}</p>}
                        {selectedOrder.shippingAddress.street && <p>{selectedOrder.shippingAddress.street}</p>}
                        {(selectedOrder.shippingAddress.city || selectedOrder.shippingAddress.state || selectedOrder.shippingAddress.pincode) && (
                          <p>
                            {[selectedOrder.shippingAddress.city, selectedOrder.shippingAddress.state, selectedOrder.shippingAddress.pincode].filter(Boolean).join(", ")}
                          </p>
                        )}
                        {selectedOrder.shippingAddress.phone && <p className="mt-1">{selectedOrder.shippingAddress.phone}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Timeline */}
                <div className="rounded-xl border border-border p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Timeline</h3>
                  <div className="relative ml-2">
                    <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border" />
                    <div className="space-y-4">
                      {(() => {
                        const timelineSteps = selectedOrder.timeline && selectedOrder.timeline.length > 0
                          ? selectedOrder.timeline
                          : (() => {
                              const steps: { status: string; date: string }[] = []
                              const orderStatuses = ["pending", "confirmed", "processing", "shipped", "delivered"]
                              const currentIdx = orderStatuses.indexOf(selectedOrder.orderStatus)
                              if (currentIdx === -1) {
                                steps.push({ status: selectedOrder.orderStatus, date: selectedOrder.createdAt })
                              } else {
                                for (let i = 0; i <= currentIdx; i++) {
                                  steps.push({
                                    status: orderStatuses[i],
                                    date: i === currentIdx ? selectedOrder.updatedAt : selectedOrder.createdAt,
                                  })
                                }
                              }
                              return steps
                            })()
                        return timelineSteps.map((step, idx) => {
                          const Icon = TIMELINE_ICONS[step.status] ?? CircleDashed
                          const isCurrent = idx === timelineSteps.length - 1
                          return (
                            <div key={idx} className="relative flex items-start gap-3">
                              <div className={cn(
                                "relative z-10 flex size-[15px] items-center justify-center rounded-full border-2 shrink-0 mt-0.5",
                                isCurrent
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background text-muted-foreground",
                              )}>
                                <Icon className="size-2.5" />
                              </div>
                              <div className="min-w-0">
                                <p className={cn("text-sm capitalize", isCurrent ? "font-medium" : "text-muted-foreground")}>
                                  {step.status === "processing" ? "Packed" : step.status}
                                </p>
                                <p className="text-[11px] text-muted-foreground">{formatDateTime(step.date)}</p>
                              </div>
                            </div>
                          )
                        })
                      })()}
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                {canPack(selectedOrder.orderStatus) && (
                  <button
                    type="button"
                    onClick={() => handleMarkPacked(selectedOrder._id)}
                    disabled={updatingId === selectedOrder._id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 w-full"
                  >
                    <PackageCheck className="size-4" />
                    {updatingId === selectedOrder._id ? "Updating..." : "Mark as Packed"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
