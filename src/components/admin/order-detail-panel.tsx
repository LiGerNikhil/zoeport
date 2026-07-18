"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Package, MapPin, CreditCard, Truck, Clock, User, AlertCircle } from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { springSlideIn } from "@/lib/motion"

interface OrderItem {
  _id: string
  name: string
  price: number
  quantity: number
  image?: string
}

interface ShippingAddress {
  fullName: string
  street: string
  city: string
  state: string
  zip: string
  country: string
  phone?: string
}

interface OrderDetail {
  _id: string
  orderNumber: string
  orderStatus: string
  paymentStatus: string
  paymentMethod?: string
  subtotal: number
  tax: number
  shipping: number
  total: number
  items: OrderItem[]
  shippingAddress: ShippingAddress
  deliverySlot?: { date: string; time: string }
  user?: { _id: string; name: string; email: string }
  createdAt: string
  updatedAt: string
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped: "bg-cyan-100 text-cyan-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
}

interface Props {
  orderId: string | null
  onClose: () => void
  onStatusChange: (orderId: string, newStatus: string) => void
}

const STATUS_FLOW: Record<string, string | null> = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "shipped",
  shipped: "delivered",
  delivered: null,
  cancelled: null,
}

export function OrderDetailPanel({ orderId, onClose, onStatusChange }: Props) {
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [advancing, setAdvancing] = useState(false)
  const [statusMessage, setStatusMessage] = useState("")

  useEffect(() => {
    if (!orderId) {
      setOrder(null)
      return
    }
    setLoading(true)
    setStatusMessage("")
    fetch(`/api/admin/orders/${orderId}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.order) setOrder(data.order)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [orderId])

  async function handleAdvance() {
    if (!order) return
    const nextStatus = STATUS_FLOW[order.orderStatus]
    if (!nextStatus) return

    setAdvancing(true)
    setStatusMessage("")
    try {
      const res = await fetch(`/api/admin/orders/${order._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: nextStatus }),
      })
      if (res.ok) {
        setOrder((prev) => prev ? { ...prev, orderStatus: nextStatus } : prev)
        setStatusMessage(`Status updated to "${nextStatus}"`)
        onStatusChange(order._id, nextStatus)
      }
    } catch { /* silent */ }
    finally { setAdvancing(false) }
  }

  return (
    <AnimatePresence>
      {orderId && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={springSlideIn}
            className={cn(
              "fixed z-50 bg-surface border-l border-border overflow-y-auto",
              "inset-0 md:inset-y-0 md:right-0 md:w-[480px]",
            )}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-5 py-4">
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">
                  {loading ? "Loading..." : order?.orderNumber ?? "Order Details"}
                </p>
                {order && (
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize mt-1",
                      STATUS_COLORS[order.orderStatus] ?? "bg-muted text-muted-foreground",
                    )}
                  >
                    {order.orderStatus}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl hover:bg-accent transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              {loading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-4 w-2/3 bg-muted rounded" />
                  <div className="h-20 bg-muted rounded-xl" />
                  <div className="h-20 bg-muted rounded-xl" />
                </div>
              ) : order ? (
                <>
                  {/* Status message */}
                  {statusMessage && (
                    <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/20 p-3 text-xs text-success font-medium">
                      <AlertCircle className="size-4 shrink-0" />
                      {statusMessage}
                    </div>
                  )}

                  {/* Status actions */}
                  <div className="flex gap-2">
                    {STATUS_FLOW[order.orderStatus] && (
                      <button
                        type="button"
                        onClick={handleAdvance}
                        disabled={advancing}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:scale-[0.97] transition-all disabled:opacity-50"
                      >
                        {advancing ? "..." : `${STATUS_FLOW[order.orderStatus]} →`}
                      </button>
                    )}
                  </div>

                  {/* Customer */}
                  <Section title="Customer" icon={User}>
                    {order.user ? (
                      <div className="text-sm space-y-0.5">
                        <p className="font-medium">{order.user.name}</p>
                        <p className="text-muted-foreground">{order.user.email}</p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Guest</p>
                    )}
                  </Section>

                  {/* Order items */}
                  <Section title={`Items (${order.items.length})`} icon={Package}>
                    <div className="divide-y divide-border">
                      {order.items.map((item, i) => (
                        <div key={item._id ?? i} className="flex items-center justify-between py-2 text-sm">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium truncate">{item.name}</p>
                            <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                          </div>
                          <span className="font-medium shrink-0 ml-2">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border pt-2 space-y-1 text-sm">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Subtotal</span>
                        <span>{formatCurrency(order.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Shipping</span>
                        <span>{order.shipping > 0 ? formatCurrency(order.shipping) : "Free"}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Tax</span>
                        <span>{formatCurrency(order.tax)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-base pt-1 border-t border-border">
                        <span>Total</span>
                        <span>{formatCurrency(order.total)}</span>
                      </div>
                    </div>
                  </Section>

                  {/* Shipping address */}
                  {order.shippingAddress && (
                    <Section title="Shipping Address" icon={MapPin}>
                      <div className="text-sm space-y-0.5">
                        <p className="font-medium">{order.shippingAddress.fullName}</p>
                        <p className="text-muted-foreground">{order.shippingAddress.street}</p>
                        <p className="text-muted-foreground">
                          {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
                        </p>
                        {order.shippingAddress.phone && (
                          <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
                        )}
                      </div>
                    </Section>
                  )}

                  {/* Delivery slot */}
                  {order.deliverySlot && (
                    <Section title="Delivery Slot" icon={Truck}>
                      <p className="text-sm">
                        {new Date(order.deliverySlot.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                        {" · "}
                        {order.deliverySlot.time}
                      </p>
                    </Section>
                  )}

                  {/* Payment */}
                  <Section title="Payment" icon={CreditCard}>
                    <div className="text-sm space-y-1">
                      <p className="flex items-center gap-2">
                        <span className="text-muted-foreground">Method:</span>
                        <span className="font-medium capitalize">{order.paymentMethod ?? "N/A"}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="text-muted-foreground">Status:</span>
                        <span className={cn(
                          "inline-block rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                          order.paymentStatus === "paid" ? "bg-green-100 text-green-700" :
                          order.paymentStatus === "pending" ? "bg-yellow-100 text-yellow-700" :
                          order.paymentStatus === "failed" ? "bg-red-100 text-red-700" :
                          "bg-muted text-muted-foreground",
                        )}>
                          {order.paymentStatus}
                        </span>
                      </p>
                    </div>
                  </Section>

                  {/* Timeline */}
                  <Section title="Timeline" icon={Clock}>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>Created: {formatDate(order.createdAt)}</p>
                      <p>Updated: {formatDate(order.updatedAt)}</p>
                    </div>
                  </Section>
                </>
              ) : (
                <div className="text-center text-sm text-muted-foreground py-8">
                  Order not found
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function Section({ title, icon: Icon, children }: { title: string; icon: typeof Package; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        <Icon className="size-3.5" />
        {title}
      </div>
      <div className="rounded-xl border border-border bg-background/50 p-3.5">
        {children}
      </div>
    </div>
  )
}
