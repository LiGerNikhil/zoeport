"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Mail,
  Phone,
  Calendar,
  Building2,
  MapPin,
  FileText,
  Package,
  ShoppingCart,
  IndianRupee,
  Globe,
  BadgeCheck,
  Tag,
  Wallet,
  TrendingUp,
  CircleDollarSign,
  Ban,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react"
import { springSlideIn } from "@/lib/motion"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"

interface RetailerUser {
  _id: string
  name: string
  email: string
  phone: string
  role: string
  isActive: boolean
  createdAt: string
}

interface RetailerCategoryEntry {
  _id: string
  category: { _id: string; name: string; slug: string } | string
  status: string
  requestedAt: string
  approvedAt?: string
  approvedBy?: { name: string } | string
}

interface RetailerProduct {
  _id: string
  name: string
  slug: string
  price: number
  stock: number
  isActive: boolean
  approvalStatus: string
  images: string[]
  createdAt: string
}

interface RetailerOrder {
  _id: string
  orderNumber: string
  orderStatus: string
  paymentStatus: string
  total: number
  createdAt: string
}

interface RetailerDetail {
  _id: string
  businessName: string
  gstNumber: string
  panNumber: string
  businessType: string
  category: string
  yearsInBusiness: number
  website?: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  country: string
  pincode: string
  status: string
  remarks?: string
  approvedAt?: string
  commissionRate: number
  walletBalance: number
  pendingEarnings: number
  settledEarnings: number
  totalRevenue: number
  totalOrders: number
  totalProducts: number
  averageRating: number
  documents: {
    gstCertificate?: string
    panCard?: string
    aadhaarCard?: string
    shopLicense?: string
    cancelledCheque?: string
    profilePhoto?: string
  }
  user: RetailerUser | null
  productCount: number
  orderCount: number
  retailerCategories: RetailerCategoryEntry[]
  categoryStatusCounts: Record<string, number>
  earningsStats: Record<string, { total: number; count: number }>
  payoutStats: Record<string, { total: number; count: number }>
  recentProducts: RetailerProduct[]
  recentOrders: RetailerOrder[]
  createdAt: string
}

interface RetailerDetailPanelProps {
  retailerId: string | null
  onClose: () => void
  onUpdate?: () => void
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  under_review: "bg-blue-100 text-blue-700 border-blue-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
  suspended: "bg-orange-100 text-orange-700 border-orange-200",
}

const CAT_STATUS_BADGE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
}

const ORDER_STATUS_BADGE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-700 border-blue-200",
  processing: "bg-indigo-100 text-indigo-700 border-indigo-200",
  shipped: "bg-purple-100 text-purple-700 border-purple-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
}

const TABS = ["overview", "categories", "products", "orders", "financials"] as const
type Tab = (typeof TABS)[number]

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function categoryName(cat: RetailerCategoryEntry["category"]): string {
  if (typeof cat === "string") return cat
  return cat?.name ?? "Unknown"
}

export function RetailerDetailPanel({ retailerId, onClose, onUpdate }: RetailerDetailPanelProps) {
  const [retailer, setRetailer] = useState<RetailerDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>("overview")
  const [commissionModal, setCommissionModal] = useState(false)
  const [commissionValue, setCommissionValue] = useState("")
  const [savingCommission, setSavingCommission] = useState(false)
  const [freezing, setFreezing] = useState(false)
  const [categoryAction, setCategoryAction] = useState<{ id: string; action: "approved" | "rejected" } | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchDetail = useCallback(async () => {
    if (!retailerId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/retailers/${retailerId}`)
      if (res.ok) {
        const data = await res.json()
        setRetailer(data.retailer)
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [retailerId])

  useEffect(() => {
    if (!retailerId) {
      setRetailer(null)
      return
    }
    setActiveTab("overview")
    fetchDetail()
  }, [retailerId, fetchDetail])

  async function adjustCommission() {
    if (!retailer || !commissionValue) return
    setSavingCommission(true)
    try {
      const res = await fetch(`/api/admin/retailers/${retailer._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commissionRate: Number(commissionValue) }),
      })
      if (res.ok) {
        setCommissionModal(false)
        fetchDetail()
        onUpdate?.()
      }
    } catch {
      /* silent */
    } finally {
      setSavingCommission(false)
    }
  }

  async function freezeProducts() {
    if (!retailer) return
    if (!confirm("Deactivate all products for this retailer?")) return
    setFreezing(true)
    try {
      const res = await fetch(`/api/admin/retailers/${retailer._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ freezeProducts: true }),
      })
      if (res.ok) {
        fetchDetail()
        onUpdate?.()
      }
    } catch {
      /* silent */
    } finally {
      setFreezing(false)
    }
  }

  async function handleCategoryAction() {
    if (!retailer || !categoryAction) return
    setActionLoading(categoryAction.id)
    try {
      const res = await fetch(`/api/admin/retailers/${retailer._id}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId: categoryAction.id, status: categoryAction.action }),
      })
      if (res.ok) {
        setCategoryAction(null)
        fetchDetail()
      }
    } catch {
      /* silent */
    } finally {
      setActionLoading(null)
    }
  }

  const catPending = retailer?.retailerCategories?.filter((c) => c.status === "pending") ?? []

  return (
    <AnimatePresence>
      {retailerId && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/30 md:bg-black/10"
            onClick={onClose}
          />
          <motion.div
            key={retailerId}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={springSlideIn}
            className="fixed right-0 top-0 z-50 flex h-full w-full flex-col bg-background shadow-xl md:w-[560px] safe-padding-y"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
              >
                <X className="size-5" />
              </button>
              <h2 className="text-sm font-bold truncate">Retailer Details</h2>
            </div>

            {loading && !retailer ? (
              <div className="flex-1 space-y-4 p-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="size-12 rounded-full bg-muted" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-40 rounded bg-muted" />
                    <div className="h-3 w-56 rounded bg-muted" />
                  </div>
                </div>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-xl bg-muted" />
                ))}
              </div>
            ) : retailer ? (
              <>
                {/* Tabs */}
                <div className="flex gap-1 overflow-x-auto px-4 pt-3 pb-1 shrink-0 border-b border-border">
                  {TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        "relative rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap",
                        activeTab === tab
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-accent",
                      )}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      {tab === "categories" && catPending.length > 0 && (
                        <span className="ml-1 inline-flex size-4 items-center justify-center rounded-full bg-yellow-500 text-[9px] font-bold text-white">
                          {catPending.length}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto">
                  {activeTab === "overview" && (
                    <>
                      <div className="p-4 border-b border-border">
                        <div className="flex items-center gap-4">
                          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                            {retailer.businessName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-base font-bold truncate">{retailer.businessName}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                              {retailer.user?.name ?? "N/A"} &middot; {retailer.user?.email ?? ""}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium border",
                                  STATUS_BADGE[retailer.status] ?? "bg-gray-100 text-gray-700 border-gray-200",
                                )}
                              >
                                {retailer.status.replace("_", " ")}
                              </span>
                              {retailer.remarks && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium border border-border">
                                  Has remarks
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                          <InfoRow icon={Building2} label="Type" value={retailer.businessType} />
                          <InfoRow icon={FileText} label="Category" value={retailer.category} />
                          <InfoRow icon={Mail} label="Email" value={retailer.user?.email ?? "—"} />
                          <InfoRow icon={Phone} label="Phone" value={retailer.user?.phone ?? "—"} />
                          <InfoRow icon={Calendar} label="Joined" value={formatDate(retailer.createdAt)} />
                          <InfoRow icon={Globe} label="Years" value={`${retailer.yearsInBusiness} yr${retailer.yearsInBusiness !== 1 ? "s" : ""}`} />
                        </div>
                      </div>

                      <div className="p-4 border-b border-border">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Business Info
                        </h3>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <InfoRow icon={FileText} label="GST" value={retailer.gstNumber} />
                          <InfoRow icon={FileText} label="PAN" value={retailer.panNumber} />
                          <InfoRow icon={MapPin} label="Address" value={`${retailer.addressLine1}${retailer.addressLine2 ? ", " + retailer.addressLine2 : ""}`} span />
                          <InfoRow icon={MapPin} label="City" value={`${retailer.city}, ${retailer.state} ${retailer.pincode}`} span />
                          <InfoRow icon={Globe} label="Country" value={retailer.country} />
                          {retailer.website && <InfoRow icon={Globe} label="Website" value={retailer.website} />}
                        </div>
                      </div>

                      <div className="p-4 border-b border-border">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Stats
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                          <StatCard icon={Package} label="Products" value={retailer.productCount} />
                          <StatCard icon={ShoppingCart} label="Orders" value={retailer.orderCount} />
                          <StatCard icon={IndianRupee} label="Revenue" value={formatCurrency(retailer.totalRevenue)} />
                        </div>
                      </div>

                      <div className="p-4 border-b border-border">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Documents
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          {(["gstCertificate", "panCard", "aadhaarCard", "shopLicense", "cancelledCheque", "profilePhoto"] as const).map(
                            (doc) => (
                              <div
                                key={doc}
                                className={cn(
                                  "flex items-center gap-2 rounded-lg border p-2.5 text-xs",
                                  retailer.documents[doc]
                                    ? "border-green-200 bg-green-50 text-green-700"
                                    : "border-border bg-muted/50 text-muted-foreground",
                                )}
                              >
                                <BadgeCheck className="size-3.5 shrink-0" />
                                <span className="truncate">{doc.replace(/([A-Z])/g, " $1").trim()}</span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="p-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCommissionValue(String(retailer.commissionRate))
                            setCommissionModal(true)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium hover:bg-accent transition-colors active:scale-95"
                        >
                          <CircleDollarSign className="size-3.5" />
                          Adjust Commission
                        </button>
                        <button
                          type="button"
                          onClick={freezeProducts}
                          disabled={freezing}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors active:scale-95 disabled:opacity-50"
                        >
                          {freezing ? <Loader2 className="size-3.5 animate-spin" /> : <Ban className="size-3.5" />}
                          Freeze Products
                        </button>
                      </div>

                      {retailer.remarks && (
                        <div className="p-4">
                          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            Admin Remarks
                          </h3>
                          <p className="text-sm text-foreground bg-muted/50 rounded-lg p-3 border border-border">
                            {retailer.remarks}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {activeTab === "categories" && (
                    <div className="p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Assigned Categories
                        </h3>
                        <div className="flex gap-2 text-[10px]">
                          <span className="text-green-600">{retailer.categoryStatusCounts?.approved ?? 0} approved</span>
                          <span className="text-yellow-600">{retailer.categoryStatusCounts?.pending ?? 0} pending</span>
                          <span className="text-red-600">{retailer.categoryStatusCounts?.rejected ?? 0} rejected</span>
                        </div>
                      </div>

                      {retailer.retailerCategories?.length === 0 ? (
                        <EmptyState icon={Tag} title="No categories assigned" compact />
                      ) : (
                        <div className="space-y-2">
                          {retailer.retailerCategories?.map((rc) => (
                            <div
                              key={rc._id}
                              className="flex items-center justify-between rounded-xl border border-border bg-surface p-3"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium truncate">{categoryName(rc.category)}</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5">
                                  Requested {formatDate(rc.requestedAt)}
                                  {rc.approvedAt && <> · Approved {formatDate(rc.approvedAt)}</>}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 ml-3">
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border",
                                    CAT_STATUS_BADGE[rc.status] ?? "bg-gray-100 text-gray-700 border-gray-200",
                                  )}
                                >
                                  {rc.status}
                                </span>
                                {rc.status === "pending" && (
                                  <div className="flex gap-1">
                                    <button
                                      type="button"
                                      onClick={() => setCategoryAction({ id: rc.category as string, action: "approved" })}
                                      disabled={actionLoading === rc.category}
                                      className="flex size-7 items-center justify-center rounded-lg border border-green-200 bg-green-50 hover:bg-green-100 transition-colors active:scale-95"
                                    >
                                      <CheckCircle className="size-3.5 text-green-600" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setCategoryAction({ id: rc.category as string, action: "rejected" })}
                                      disabled={actionLoading === rc.category}
                                      className="flex size-7 items-center justify-center rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-colors active:scale-95"
                                    >
                                      <XCircle className="size-3.5 text-red-600" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "products" && (
                    <div className="p-4 space-y-4">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Retailer Products
                      </h3>
                      {retailer.recentProducts?.length === 0 ? (
                        <EmptyState icon={Package} title="No products" compact />
                      ) : (
                        <div className="space-y-2">
                          {retailer.recentProducts?.map((p) => (
                            <div
                              key={p._id}
                              className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
                            >
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground overflow-hidden">
                                {p.images?.[0] ? (
                                  <img src={p.images[0]} alt="" className="size-full object-cover" />
                                ) : (
                                  <Package className="size-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium truncate">{p.name}</p>
                                <p className="text-[10px] text-muted-foreground">
                                  {formatCurrency(p.price)} · Stock: {p.stock}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border",
                                    p.isActive
                                      ? "bg-green-100 text-green-700 border-green-200"
                                      : "bg-red-100 text-red-700 border-red-200",
                                  )}
                                >
                                  {p.isActive ? "Active" : "Inactive"}
                                </span>
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border",
                                    CAT_STATUS_BADGE[p.approvalStatus] ?? "bg-gray-100 text-gray-700 border-gray-200",
                                  )}
                                >
                                  {p.approvalStatus}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "orders" && (
                    <div className="p-4 space-y-4">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Recent Orders
                      </h3>
                      {retailer.recentOrders?.length === 0 ? (
                        <EmptyState icon={ShoppingCart} title="No orders" compact />
                      ) : (
                        <div className="space-y-2">
                          {retailer.recentOrders?.map((o) => (
                            <div
                              key={o._id}
                              className="flex items-center justify-between rounded-xl border border-border bg-surface p-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{o.orderNumber}</p>
                                <p className="text-[10px] text-muted-foreground">{formatDate(o.createdAt)}</p>
                              </div>
                              <div className="flex items-center gap-2 ml-3">
                                <span className="text-xs font-medium">{formatCurrency(o.total)}</span>
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border",
                                    ORDER_STATUS_BADGE[o.orderStatus] ?? "bg-gray-100 text-gray-700 border-gray-200",
                                  )}
                                >
                                  {o.orderStatus}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "financials" && (
                    <div className="p-4 space-y-5">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Financial Summary
                      </h3>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-border bg-surface p-3.5">
                          <div className="flex items-center gap-2 mb-2">
                            <Wallet className="size-4 text-primary" />
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Wallet Balance</p>
                          </div>
                          <p className="text-lg font-bold">{formatCurrency(retailer.walletBalance ?? 0)}</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface p-3.5">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="size-4 text-yellow-600" />
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Pending Earnings</p>
                          </div>
                          <p className="text-lg font-bold">{formatCurrency(retailer.pendingEarnings ?? 0)}</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface p-3.5">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="size-4 text-green-600" />
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Settled Earnings</p>
                          </div>
                          <p className="text-lg font-bold">{formatCurrency(retailer.settledEarnings ?? 0)}</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface p-3.5">
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="size-4 text-blue-600" />
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Commission Rate</p>
                          </div>
                          <p className="text-lg font-bold">{retailer.commissionRate}%</p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-border bg-surface p-4">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Earnings Breakdown
                        </h4>
                        <div className="space-y-2">
                          {(["pending", "settled", "cancelled"] as const).map((status) => {
                            const stats = retailer.earningsStats?.[status]
                            return (
                              <div key={status} className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground capitalize">{status}</span>
                                <div className="flex items-center gap-3">
                                  <span className="text-muted-foreground">{stats?.count ?? 0} txns</span>
                                  <span className="font-medium">{formatCurrency(stats?.total ?? 0)}</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      <div className="rounded-xl border border-border bg-surface p-4">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Payout History
                        </h4>
                        <div className="space-y-2">
                          {(["pending", "processing", "completed", "failed"] as const).map((status) => {
                            const stats = retailer.payoutStats?.[status]
                            if (!stats) return null
                            return (
                              <div key={status} className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground capitalize">{status}</span>
                                <div className="flex items-center gap-3">
                                  <span className="text-muted-foreground">{stats.count} txns</span>
                                  <span className="font-medium">{formatCurrency(stats.total)}</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : null}

            {/* Commission Modal */}
            <AnimatePresence>
              {commissionModal && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-10 bg-black/30"
                    onClick={() => setCommissionModal(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute inset-0 z-10 flex items-center justify-center p-4"
                  >
                    <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-5 shadow-xl space-y-4">
                      <h3 className="text-sm font-bold">Adjust Commission Rate</h3>
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Commission (%)</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={commissionValue}
                          onChange={(e) => setCommissionValue(e.target.value)}
                          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary/50 transition-colors"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setCommissionModal(false)}
                          className="rounded-xl px-4 py-2 text-xs font-medium border border-border hover:bg-accent transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={adjustCommission}
                          disabled={savingCommission || !commissionValue}
                          className="rounded-xl px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary/90 transition-colors active:scale-95 disabled:opacity-40"
                        >
                          {savingCommission ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Category action confirm */}
            <AnimatePresence>
              {categoryAction && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-10 bg-black/30"
                    onClick={() => setCategoryAction(null)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute inset-0 z-10 flex items-center justify-center p-4"
                  >
                    <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-5 shadow-xl space-y-4">
                      <h3 className="text-sm font-bold">
                        {categoryAction.action === "approved" ? "Approve" : "Reject"} Category
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Are you sure you want to {categoryAction.action} this category request?
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setCategoryAction(null)}
                          className="rounded-xl px-4 py-2 text-xs font-medium border border-border hover:bg-accent transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleCategoryAction}
                          disabled={actionLoading !== null}
                          className={cn(
                            "rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors active:scale-95 disabled:opacity-40",
                            categoryAction.action === "approved"
                              ? "bg-green-600 hover:bg-green-700"
                              : "bg-destructive hover:bg-destructive/90",
                          )}
                        >
                          {actionLoading ? "Processing..." : categoryAction.action === "approved" ? "Approve" : "Reject"}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function InfoRow({
  icon: Icon,
  label,
  value,
  span,
}: {
  icon: any
  label: string
  value: string
  span?: boolean
}) {
  return (
    <div className={cn("flex items-start gap-2 text-muted-foreground", span && "col-span-2")}>
      <Icon className="size-3.5 shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider font-medium opacity-60">{label}</p>
        <p className="truncate">{value}</p>
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: any
  label: string
  value: string | number
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-border bg-surface p-3 text-center">
      <Icon className="size-4 text-primary" />
      <p className="text-sm font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  )
}
