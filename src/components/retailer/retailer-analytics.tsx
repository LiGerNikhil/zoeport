"use client"

import { useState, useEffect, useCallback } from "react"
import {
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  Download,
  FileText,
  FileSpreadsheet,
  BarChart3,
  Calendar,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"

interface Analytics {
  revenue: {
    total: number
    thisMonth: number
    lastMonth: number
    growth: number
  }
  orders: {
    total: number
    delivered: number
    pending: number
    cancelled: number
  }
  products: {
    total: number
    active: number
    pendingApproval: number
    rejected: number
  }
  monthlyRevenue: { month: string; revenue: number }[]
  topProducts: { _id: string; name: string; revenue: number; orders: number }[]
  customerGrowth: { month: string; customers: number }[]
}

const PERIODS = ["daily", "weekly", "monthly", "yearly"]

function MetricCard({
  label,
  value,
  icon: Icon,
  accent,
  sub,
}: {
  label: string
  value: string | number
  icon: typeof Package
  accent: string
  sub?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-4 md:p-5">
      <div className="flex items-center gap-3">
        <div className={cn("flex size-10 items-center justify-center rounded-lg", accent)}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold truncate">{value}</p>
          {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
        </div>
      </div>
    </div>
  )
}

export function RetailerAnalytics() {
  const [data, setData] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [period, setPeriod] = useState("monthly")

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/retailer/analytics")
      if (!res.ok) throw new Error("Failed to fetch analytics")
      setData(await res.json())
    } catch {
      setError("Failed to load analytics")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted" />
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-muted" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <button type="button" onClick={fetchData} className="mt-3 text-sm font-medium text-primary hover:underline">
          Retry
        </button>
      </div>
    )
  }

  const maxRevenue = Math.max(...(data?.monthlyRevenue?.map((m) => m.revenue) ?? [1]), 1)
  const maxCustomers = Math.max(...(data?.customerGrowth?.map((c) => c.customers) ?? [1]), 1)
  const maxProductRevenue = Math.max(...(data?.topProducts?.map((p) => p.revenue) ?? [1]), 1)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Analytics</h1>
          <p className="text-sm text-muted-foreground">Overview of your store performance</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-xl border border-border bg-background p-1">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  period === p
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent",
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Revenue"
          value={formatCurrency(data?.revenue.total ?? 0)}
          icon={IndianRupee}
          accent="bg-green-500/10 text-green-600"
        />
        <MetricCard
          label="This Month"
          value={formatCurrency(data?.revenue.thisMonth ?? 0)}
          icon={TrendingUp}
          accent="bg-blue-500/10 text-blue-600"
          sub={
            data?.revenue.growth !== undefined
              ? `${data.revenue.growth > 0 ? "+" : ""}${data.revenue.growth.toFixed(1)}% vs last month`
              : undefined
          }
        />
        <MetricCard
          label="Last Month"
          value={formatCurrency(data?.revenue.lastMonth ?? 0)}
          icon={TrendingUp}
          accent="bg-purple-500/10 text-purple-600"
        />
        <MetricCard
          label="Growth"
          value={`${(data?.revenue.growth ?? 0) >= 0 ? "+" : ""}${(data?.revenue.growth ?? 0).toFixed(1)}%`}
          icon={(data?.revenue.growth ?? 0) >= 0 ? ArrowUpRight : ArrowDownRight}
          accent={cn(
            (data?.revenue.growth ?? 0) >= 0
              ? "bg-green-500/10 text-green-600"
              : "bg-red-500/10 text-red-600",
          )}
        />
      </div>

      {/* Order stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Orders"
          value={data?.orders.total ?? 0}
          icon={ShoppingBag}
          accent="bg-primary/10 text-primary"
        />
        <MetricCard
          label="Delivered"
          value={data?.orders.delivered ?? 0}
          icon={Package}
          accent="bg-green-500/10 text-green-600"
        />
        <MetricCard
          label="Pending"
          value={data?.orders.pending ?? 0}
          icon={ShoppingBag}
          accent="bg-amber-500/10 text-amber-600"
        />
        <MetricCard
          label="Cancelled"
          value={data?.orders.cancelled ?? 0}
          icon={ShoppingBag}
          accent="bg-red-500/10 text-red-600"
        />
      </div>

      {/* Product stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Products"
          value={data?.products.total ?? 0}
          icon={Package}
          accent="bg-indigo-500/10 text-indigo-600"
        />
        <MetricCard
          label="Active"
          value={data?.products.active ?? 0}
          icon={Package}
          accent="bg-green-500/10 text-green-600"
        />
        <MetricCard
          label="Pending Approval"
          value={data?.products.pendingApproval ?? 0}
          icon={Package}
          accent="bg-amber-500/10 text-amber-600"
        />
        <MetricCard
          label="Rejected"
          value={data?.products.rejected ?? 0}
          icon={Package}
          accent="bg-red-500/10 text-red-600"
        />
      </div>

      {/* Monthly revenue chart */}
      {data?.monthlyRevenue && data.monthlyRevenue.length > 0 && (
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Monthly Revenue</h2>
          </div>
          <div className="flex items-end gap-3 h-48">
            {data.monthlyRevenue.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] text-muted-foreground font-medium">
                  {formatCurrency(m.revenue)}
                </span>
                <div className="w-full relative">
                  <div
                    className="w-full rounded-t-md bg-primary/20 transition-all"
                    style={{ height: `${Math.max(4, (m.revenue / maxRevenue) * 120)}px` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{m.month}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {/* Top selling products */}
        {data?.topProducts && data.topProducts.length > 0 && (
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Top Selling Products</h2>
            </div>
            <div className="space-y-3">
              {data.topProducts.map((p) => (
                <div key={p._id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium truncate max-w-[70%]">{p.name}</span>
                    <span className="text-xs text-muted-foreground">{formatCurrency(p.revenue)}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary/30 transition-all"
                      style={{ width: `${Math.max(4, (p.revenue / maxProductRevenue) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer growth */}
        {data?.customerGrowth && data.customerGrowth.length > 0 && (
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 mb-4">
              <Users className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Customer Growth</h2>
            </div>
            <div className="flex items-end gap-3 h-40">
              {data.customerGrowth.map((c) => (
                <div key={c.month} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-muted-foreground font-medium">{c.customers}</span>
                  <div className="w-full relative">
                    <div
                      className="w-full rounded-t-md bg-blue-500/20 transition-all"
                      style={{ height: `${Math.max(4, (c.customers / maxCustomers) * 100)}px` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{c.month}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reports section */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center gap-2 mb-4">
          <Download className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Reports</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-xs font-medium text-muted-foreground hover:bg-accent transition-colors"
          >
            <FileText className="size-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-xs font-medium text-muted-foreground hover:bg-accent transition-colors"
          >
            <FileSpreadsheet className="size-3.5" />
            Export Excel
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-xs font-medium text-muted-foreground hover:bg-accent transition-colors"
          >
            <Download className="size-3.5" />
            Export CSV
          </button>
        </div>
      </div>
    </div>
  )
}
