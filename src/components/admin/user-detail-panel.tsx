"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Mail, Phone, Calendar, ShoppingBag, Heart, Package, ChevronRight, MapPin } from "lucide-react"
import { springSlideIn } from "@/lib/motion"
import { cn, formatCurrency } from "@/lib/utils"

interface UserDetail {
  _id: string
  name: string
  email: string
  phone: string
  role: "customer" | "admin"
  isActive: boolean
  createdAt: string
  addressCount: number
  wishlist: Array<{
    _id: string
    name: string
    price: number
    images?: string[]
  }>
}

interface OrderSummary {
  _id: string
  orderNumber: string
  orderStatus: string
  total: number
  itemCount: number
  createdAt: string
}

interface UserDetailPanelProps {
  userId: string | null
  onClose: () => void
}

const STATUS_ORDER = ["confirmed", "processing", "shipped", "delivered"]

const STATUS_BADGE: Record<string, string> = {
  confirmed: "bg-yellow-100 text-yellow-700 border-yellow-200",
  processing: "bg-blue-100 text-blue-700 border-blue-200",
  shipped: "bg-purple-100 text-purple-700 border-purple-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
}

export function UserDetailPanel({ userId, onClose }: UserDetailPanelProps) {
  const [user, setUser] = useState<UserDetail | null>(null)
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<"orders" | "wishlist">("orders")

  useEffect(() => {
    if (!userId) { setUser(null); setOrders([]); return }
    setLoading(true)
    fetch(`/api/admin/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user)
        setOrders(data.orders ?? [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [userId])

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <AnimatePresence>
      {userId && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/30 md:bg-black/10"
            onClick={onClose}
          />
          <motion.div
            key={userId}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={springSlideIn}
            className="fixed right-0 top-0 z-50 flex h-full w-full flex-col bg-background shadow-xl md:w-[480px] safe-padding-y"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border px-4 py-3 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
              >
                <X className="size-5" />
              </button>
              <h2 className="text-sm font-bold truncate">User Details</h2>
            </div>

            {loading ? (
              <div className="flex-1 space-y-4 p-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="size-12 rounded-full bg-muted" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-40 rounded bg-muted" />
                    <div className="h-3 w-56 rounded bg-muted" />
                  </div>
                </div>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-xl bg-muted" />
                ))}
              </div>
            ) : user ? (
              <div className="flex-1 overflow-y-auto">
                {/* User info card */}
                <div className="p-4 border-b border-border">
                  <div className="flex items-center gap-4">
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold truncate">{user.name}</p>
                      <div className="mt-1 flex flex-wrap gap-2">
                        <span className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium border",
                          user.role === "admin"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : "bg-blue-50 text-blue-700 border-blue-200",
                        )}>
                          {user.role}
                        </span>
                        <span className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium border",
                          user.isActive
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-red-50 text-red-700 border-red-200",
                        )}>
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    {user.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="size-3.5 shrink-0" />
                        <span>{user.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="size-3.5 shrink-0" />
                      <span>Joined {formatDate(user.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>{user.addressCount} address{user.addressCount !== 1 ? "es" : ""}</span>
                    </div>
                  </div>
                </div>

                {/* Tabs: Orders / Wishlist */}
                <div className="flex border-b border-border">
                  {[
                    { key: "orders" as const, label: "Orders", icon: Package },
                    { key: "wishlist" as const, label: "Wishlist", icon: Heart },
                  ].map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setTab(t.key)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors border-b-2 -mb-[1px]",
                        tab === t.key
                          ? "border-primary text-primary"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <t.icon className="size-3.5" />
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div className="p-4 space-y-2">
                  {tab === "orders" ? (
                    orders.length === 0 ? (
                      <div className="flex flex-col items-center py-12 text-muted-foreground">
                        <Package className="size-8 mb-2 opacity-30" />
                        <p className="text-sm">No orders yet</p>
                      </div>
                    ) : (
                      orders.map((order) => (
                        <div
                          key={order._id}
                          className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5"
                        >
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <ShoppingBag className="size-4 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold">#{order.orderNumber}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {order.itemCount} item{order.itemCount !== 1 ? "s" : ""} · {formatCurrency(order.total)}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <span className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold border",
                            STATUS_BADGE[order.orderStatus] ?? "bg-gray-100 text-gray-700 border-gray-200",
                          )}>
                            {order.orderStatus}
                          </span>
                        </div>
                      ))
                    )
                  ) : (
                    user.wishlist.length === 0 ? (
                      <div className="flex flex-col items-center py-12 text-muted-foreground">
                        <Heart className="size-8 mb-2 opacity-30" />
                        <p className="text-sm">No wishlist items</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {user.wishlist.map((item) => (
                          <div
                            key={item._id}
                            className="flex flex-col rounded-xl border border-border bg-surface p-3"
                          >
                            <div className="aspect-square w-full rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mb-2">
                              <span className="text-lg font-bold text-primary/20">
                                {item.name.charAt(0)}
                              </span>
                            </div>
                            <p className="text-xs font-semibold line-clamp-2 leading-tight">
                              {item.name}
                            </p>
                            <p className="mt-1 text-xs font-bold">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              </div>
            ) : null}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
