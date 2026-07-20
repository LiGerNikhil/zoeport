"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Wallet,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Download,
  IndianRupee,
  CreditCard,
  Building2,
  X,
  AlertCircle,
  TrendingUp,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"

interface Earning {
  _id: string
  order: { orderNumber?: string } | string
  product: { name?: string } | string
  orderAmount: number
  commission: number
  gst: number
  netEarning: number
  status: "pending" | "settled" | "cancelled"
  createdAt: string
}

interface Payout {
  _id: string
  amount: number
  method: "upi" | "bank_transfer"
  upiId?: string
  bankAccount?: { accountNumber: string; ifscCode: string; bankName: string; accountHolder: string }
  status: "pending" | "processing" | "completed" | "failed"
  transactionId?: string
  createdAt: string
}

interface Totals {
  totalEarnings: number
  pendingAmount: number
  settledAmount: number
  cancelledAmount: number
  walletBalance: number
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  settled: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  processing: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

const EARNING_TABS = ["all", "pending", "settled"]

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: string; icon: typeof Wallet; accent: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4 md:p-5">
      <div className="flex items-center gap-3">
        <div className={cn("flex size-10 items-center justify-center rounded-lg", accent)}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold truncate">{value}</p>
        </div>
      </div>
    </div>
  )
}

export function RetailerEarnings() {
  const [earnings, setEarnings] = useState<Earning[]>([])
  const [payouts, setPayouts] = useState<Payout[]>([])
  const [totals, setTotals] = useState<Totals | null>(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showPayoutModal, setShowPayoutModal] = useState(false)
  const [payoutAmount, setPayoutAmount] = useState("")
  const [payoutMethod, setPayoutMethod] = useState<"upi" | "bank_transfer">("upi")
  const [upiId, setUpiId] = useState("")
  const [bankAccount, setBankAccount] = useState({ accountNumber: "", ifscCode: "", bankName: "", accountHolder: "" })
  const [submitting, setSubmitting] = useState(false)
  const [payoutError, setPayoutError] = useState("")

  const fetchEarnings = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: "20" })
      if (statusFilter !== "all") params.set("status", statusFilter)
      const res = await fetch(`/api/retailer/earnings?${params}`)
      if (!res.ok) throw new Error("Failed to fetch earnings")
      const data = await res.json()
      setEarnings(data.earnings ?? [])
      setTotal(data.total ?? 0)
      setTotalPages(data.totalPages ?? 1)
      setTotals(data.totals ?? null)
    } catch {
      setError("Failed to load earnings")
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter])

  const fetchPayouts = useCallback(async () => {
    try {
      const res = await fetch("/api/retailer/payouts")
      if (res.ok) {
        const data = await res.json()
        setPayouts(data.payouts ?? [])
      }
    } catch {
      /* silent */
    }
  }, [])

  useEffect(() => {
    fetchEarnings()
  }, [fetchEarnings])

  useEffect(() => {
    fetchPayouts()
  }, [fetchPayouts])

  async function handleRequestPayout() {
    setSubmitting(true)
    setPayoutError("")
    try {
      const body: Record<string, unknown> = {
        amount: parseFloat(payoutAmount),
        method: payoutMethod,
      }
      if (payoutMethod === "upi") {
        body.upiId = upiId
      } else {
        body.bankAccount = bankAccount
      }
      const res = await fetch("/api/retailer/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? "Failed to create payout")
      }
      setShowPayoutModal(false)
      setPayoutAmount("")
      setUpiId("")
      setBankAccount({ accountNumber: "", ifscCode: "", bankName: "", accountHolder: "" })
      fetchEarnings()
      fetchPayouts()
    } catch (err) {
      setPayoutError(err instanceof Error ? err.message : "Failed to create payout")
    } finally {
      setSubmitting(false)
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  }

  const walletBalance = totals?.walletBalance ?? 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold">Earnings & Payouts</h1>
        <p className="text-sm text-muted-foreground">Track your earnings and request payouts</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Wallet stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Wallet Balance"
          value={formatCurrency(walletBalance)}
          icon={Wallet}
          accent="bg-green-500/10 text-green-600"
        />
        <StatCard
          label="Pending Settlement"
          value={formatCurrency(totals?.pendingAmount ?? 0)}
          icon={Clock}
          accent="bg-amber-500/10 text-amber-600"
        />
        <StatCard
          label="Total Settled"
          value={formatCurrency(totals?.settledAmount ?? 0)}
          icon={CheckCircle2}
          accent="bg-blue-500/10 text-blue-600"
        />
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 rounded-xl border border-border bg-background p-1">
        {EARNING_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => { setStatusFilter(tab); setPage(1) }}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              statusFilter === tab
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent",
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Earnings list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : earnings.length === 0 ? (
        <EmptyState
          icon={IndianRupee}
          title="No earnings found"
          description={statusFilter !== "all" ? "Try a different filter" : "Earnings will appear here once orders are delivered"}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Order</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Product</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Amount</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Commission</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">GST</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Net Earnings</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {earnings.map((e) => (
                  <tr key={e._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-primary">
                      {typeof e.order === "object" ? e.order.orderNumber ?? "—" : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {typeof e.product === "object" ? e.product.name ?? "—" : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(e.orderAmount)}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(e.commission)}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(e.gst)}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">{formatCurrency(e.netEarning)}</td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                        STATUS_COLORS[e.status] ?? "bg-muted text-muted-foreground",
                      )}>
                        {e.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {earnings.map((e) => (
              <div key={e._id} className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-medium text-primary">
                      {typeof e.order === "object" ? e.order.orderNumber ?? "Order" : "Order"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {typeof e.product === "object" ? e.product.name ?? "Product" : "Product"}
                    </p>
                  </div>
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                    STATUS_COLORS[e.status] ?? "bg-muted text-muted-foreground",
                  )}>
                    {e.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDate(e.createdAt)}</span>
                  <span className="text-sm font-semibold text-foreground">{formatCurrency(e.netEarning)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Page {page} of {totalPages}</p>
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

      {/* Payouts section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Payout History</h2>
          <button
            type="button"
            onClick={() => setShowPayoutModal(true)}
            disabled={walletBalance <= 0}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowUpRight className="size-3.5" />
            Request Payout
          </button>
        </div>

        {payouts.length === 0 ? (
          <EmptyState
            icon={Download}
            title="No payouts yet"
            description="Your payout history will appear here"
            compact
          />
        ) : (
          <div className="rounded-xl border border-border bg-background overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Amount</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Method</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Transaction ID</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((p) => (
                  <tr key={p._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(p.amount)}</td>
                    <td className="px-4 py-3 text-sm capitalize flex items-center gap-1.5">
                      {p.method === "upi" ? <CreditCard className="size-3.5 text-muted-foreground" /> : <Building2 className="size-3.5 text-muted-foreground" />}
                      {p.method === "upi" ? `UPI - ${p.upiId}` : `Bank - ${p.bankAccount?.bankName ?? "—"}`}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                        STATUS_COLORS[p.status] ?? "bg-muted text-muted-foreground",
                      )}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{p.transactionId ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Request Payout Modal */}
      {showPayoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowPayoutModal(false)} />
          <div className="relative w-full max-w-md rounded-xl bg-background shadow-xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Request Payout</h2>
                <p className="text-xs text-muted-foreground">Available: {formatCurrency(walletBalance)}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPayoutModal(false)}
                className="flex size-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            {payoutError && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" />
                {payoutError}
              </div>
            )}

            {/* Amount */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Amount (₹)</label>
              <input
                type="number"
                min={1}
                max={walletBalance}
                step="0.01"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
            </div>

            {/* Method selector */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Payout Method</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPayoutMethod("upi")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors",
                    payoutMethod === "upi"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  <CreditCard className="size-3.5" />
                  UPI
                </button>
                <button
                  type="button"
                  onClick={() => setPayoutMethod("bank_transfer")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors",
                    payoutMethod === "bank_transfer"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  <Building2 className="size-3.5" />
                  Bank Transfer
                </button>
              </div>
            </div>

            {/* UPI fields */}
            {payoutMethod === "upi" && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@bank"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                />
              </div>
            )}

            {/* Bank fields */}
            {payoutMethod === "bank_transfer" && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Account Holder</label>
                  <input
                    type="text"
                    value={bankAccount.accountHolder}
                    onChange={(e) => setBankAccount((prev) => ({ ...prev, accountHolder: e.target.value }))}
                    placeholder="Account holder name"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Account Number</label>
                  <input
                    type="text"
                    value={bankAccount.accountNumber}
                    onChange={(e) => setBankAccount((prev) => ({ ...prev, accountNumber: e.target.value }))}
                    placeholder="Account number"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">IFSC Code</label>
                    <input
                      type="text"
                      value={bankAccount.ifscCode}
                      onChange={(e) => setBankAccount((prev) => ({ ...prev, ifscCode: e.target.value }))}
                      placeholder="IFSC"
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Bank Name</label>
                    <input
                      type="text"
                      value={bankAccount.bankName}
                      onChange={(e) => setBankAccount((prev) => ({ ...prev, bankName: e.target.value }))}
                      placeholder="Bank name"
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleRequestPayout}
              disabled={submitting || !payoutAmount || parseFloat(payoutAmount) <= 0 || parseFloat(payoutAmount) > walletBalance}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed w-full"
            >
              {submitting ? "Submitting..." : "Submit Payout Request"}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
