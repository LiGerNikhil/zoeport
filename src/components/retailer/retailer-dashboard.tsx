"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import {
  Package,
  CheckCircle,
  AlertTriangle,
  Clock,
  ShoppingBag,
  IndianRupee,
  Wallet,
  Users,
  Star,
  TrendingUp,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Eye,
  BarChart3,
  ChevronDown,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface Stats {
  totalProducts: number
  activeProducts: number
  outOfStock: number
  pendingApproval: number
  todayOrders: number
  monthlyRevenue: number
  totalEarnings: number
  totalCustomers: number
  averageRating: number
  conversionRate: number
}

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

interface Order {
  _id: string
  orderNumber: string
  orderStatus: string
  total: number
  user?: { name: string; email: string }
  createdAt: string
}

type DateRange = "today" | "week" | "month" | "year" | "custom"

const DATE_RANGES: { label: string; value: DateRange }[] = [
  { label: "Today", value: "today" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "This Year", value: "year" },
  { label: "Custom", value: "custom" },
]

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  processing: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  shipped: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

function SkeletonWidget() {
  return (
    <div className="rounded-xl border border-border bg-background p-4 md:p-5 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-lg bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-20 rounded bg-muted" />
          <div className="h-5 w-16 rounded bg-muted" />
        </div>
      </div>
      <div className="mt-3 h-3 w-24 rounded bg-muted" />
    </div>
  )
}

function SkeletonChart() {
  return (
    <div className="rounded-xl border border-border bg-background p-5 animate-pulse">
      <div className="mb-4 h-4 w-32 rounded bg-muted" />
      <div className="flex items-end gap-3 h-40">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className="h-3 w-10 rounded bg-muted" />
            <div className="w-full rounded-t-md bg-muted" style={{ height: `${30 + Math.random() * 70}px` }} />
            <div className="h-3 w-8 rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

function MetricWidget({
  label,
  value,
  change,
  icon: Icon,
  gradient,
  isCurrency,
}: {
  label: string
  value: number
  change?: number
  icon: typeof Package
  gradient: string
  isCurrency?: boolean
}) {
  const formattedValue = isCurrency ? formatCurrency(value) : value.toLocaleString()

  return (
    <div className="rounded-xl border border-border bg-background p-4 md:p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex size-10 items-center justify-center rounded-lg shrink-0",
            gradient,
          )}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold truncate">{formattedValue}</p>
        </div>
      </div>
      {change !== undefined && change !== 0 && (
        <div className="mt-2 flex items-center gap-1">
          {change > 0 ? (
            <ArrowUpRight className="size-3 text-green-600 dark:text-green-400" />
          ) : (
            <ArrowDownRight className="size-3 text-red-600 dark:text-red-400" />
          )}
          <span
            className={cn(
              "text-xs font-medium",
              change > 0
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400",
            )}
          >
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground">vs last month</span>
        </div>
      )}
    </div>
  )
}

export function RetailerDashboard() {
  const [dateRange, setDateRange] = useState<DateRange>("month")
  const [showDropdown, setShowDropdown] = useState(false)
  const [stats, setStats] = useState<Stats | null>(null)
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [statsRes, analyticsRes, ordersRes] = await Promise.allSettled([
        fetch("/api/retailer/stats"),
        fetch("/api/retailer/analytics"),
        fetch("/api/retailer/orders?limit=5"),
      ])

      if (statsRes.status === "fulfilled" && statsRes.value.ok) {
        setStats(await statsRes.value.json())
      }
      if (analyticsRes.status === "fulfilled" && analyticsRes.value.ok) {
        setAnalytics(await analyticsRes.value.json())
      }
      if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
        const data = await ordersRes.value.json()
        setOrders(data.orders ?? [])
      }
    } catch {
      setError("Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const revenueGrowth = analytics?.revenue.growth ?? 0
  const monthlyRevenueChange = revenueGrowth

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 rounded bg-muted animate-pulse" />
          <div className="h-9 w-36 rounded-lg bg-muted animate-pulse" />
        </div>
        <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <SkeletonWidget key={i} />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <SkeletonChart key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={fetchData}>
          Retry
        </Button>
      </div>
    )
  }

  const maxRevenue = Math.max(
    ...(analytics?.monthlyRevenue?.map((m) => m.revenue) ?? [1]),
    1,
  )

  const maxTopProductRevenue = Math.max(
    ...(analytics?.topProducts?.slice(0, 5).map((p) => p.revenue) ?? [1]),
    1,
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome back! Here&apos;s your store overview.</p>
        </div>

        {/* Date Range Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-accent transition-colors"
          >
            <Clock className="size-4 text-muted-foreground" />
            {DATE_RANGES.find((d) => d.value === dateRange)?.label}
            <ChevronDown className="size-4 text-muted-foreground" />
          </button>
          {showDropdown && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
              <div className="absolute right-0 z-50 mt-1 w-40 rounded-xl border border-border bg-background shadow-lg py-1">
                {DATE_RANGES.map((range) => (
                  <button
                    key={range.value}
                    type="button"
                    onClick={() => {
                      setDateRange(range.value)
                      setShowDropdown(false)
                    }}
                    className={cn(
                      "w-full px-3 py-2 text-left text-sm hover:bg-accent transition-colors",
                      dateRange === range.value && "bg-accent font-medium",
                    )}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Metric Widgets Grid — 5×2 on desktop, 2-col on mobile */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        <MetricWidget
          label="Total Products"
          value={stats?.totalProducts ?? 0}
          icon={Package}
          gradient="bg-primary/10 text-primary"
        />
        <MetricWidget
          label="Active Products"
          value={stats?.activeProducts ?? 0}
          change={revenueGrowth}
          icon={CheckCircle}
          gradient="bg-green-500/10 text-green-600 dark:text-green-400"
        />
        <MetricWidget
          label="Out of Stock"
          value={stats?.outOfStock ?? 0}
          icon={AlertTriangle}
          gradient="bg-red-500/10 text-red-600 dark:text-red-400"
        />
        <MetricWidget
          label="Pending Approval"
          value={stats?.pendingApproval ?? 0}
          icon={Clock}
          gradient="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        />
        <MetricWidget
          label="Today's Orders"
          value={stats?.todayOrders ?? 0}
          icon={ShoppingBag}
          gradient="bg-blue-500/10 text-blue-600 dark:text-blue-400"
        />
        <MetricWidget
          label="Monthly Revenue"
          value={stats?.monthlyRevenue ?? 0}
          change={monthlyRevenueChange}
          icon={IndianRupee}
          gradient="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          isCurrency
        />
        <MetricWidget
          label="Total Earnings"
          value={stats?.totalEarnings ?? 0}
          icon={Wallet}
          gradient="bg-violet-500/10 text-violet-600 dark:text-violet-400"
          isCurrency
        />
        <MetricWidget
          label="Total Customers"
          value={stats?.totalCustomers ?? 0}
          icon={Users}
          gradient="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
        />
        <MetricWidget
          label="Average Rating"
          value={stats?.averageRating ?? 0}
          icon={Star}
          gradient="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
        />
        <MetricWidget
          label="Conversion Rate"
          value={stats?.conversionRate ?? 0}
          icon={TrendingUp}
          gradient="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
          isCurrency={false}
        />
      </div>

      {/* Charts Grid — 3 charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue Growth Chart */}
        {analytics?.monthlyRevenue && analytics.monthlyRevenue.length > 0 && (
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 mb-4">
              <IndianRupee className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Revenue Growth</h2>
            </div>
            <div className="flex items-end gap-2 h-40">
              {analytics.monthlyRevenue.map((m, idx) => {
                const isCurrentMonth = idx === analytics.monthlyRevenue.length - 1
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap">
                      {formatCurrency(m.revenue)}
                    </span>
                    <div className="w-full relative">
                      <div
                        className={cn(
                          "w-full rounded-t-md transition-all",
                          isCurrentMonth
                            ? "bg-primary"
                            : "bg-primary/20",
                        )}
                        style={{
                          height: `${Math.max(4, (m.revenue / maxRevenue) * 120)}px`,
                        }}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-[10px]",
                        isCurrentMonth
                          ? "text-foreground font-semibold"
                          : "text-muted-foreground",
                      )}
                    >
                      {m.month}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Orders by Month Chart */}
        {analytics?.customerGrowth && analytics.customerGrowth.length > 0 && (
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Orders by Month</h2>
            </div>
            <div className="flex items-end gap-2 h-40">
              {analytics.customerGrowth.map((m, idx) => {
                const isCurrentMonth = idx === analytics.customerGrowth.length - 1
                const maxCustomers = Math.max(
                  ...analytics.customerGrowth.map((c) => c.customers),
                  1,
                )
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {m.customers}
                    </span>
                    <div className="w-full relative">
                      <div
                        className={cn(
                          "w-full rounded-t-md transition-all",
                          isCurrentMonth
                            ? "bg-blue-500 dark:bg-blue-400"
                            : "bg-blue-500/20 dark:bg-blue-400/20",
                        )}
                        style={{
                          height: `${Math.max(4, (m.customers / maxCustomers) * 120)}px`,
                        }}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-[10px]",
                        isCurrentMonth
                          ? "text-foreground font-semibold"
                          : "text-muted-foreground",
                      )}
                    >
                      {m.month}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Top Selling Products */}
        {analytics?.topProducts && analytics.topProducts.length > 0 ? (
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Top Selling Products</h2>
            </div>
            <div className="space-y-3">
              {analytics.topProducts.slice(0, 5).map((product) => (
                <div key={product._id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium truncate max-w-[70%]">{product.name}</p>
                    <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">
                      {formatCurrency(product.revenue)}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${Math.max(5, (product.revenue / maxTopProductRevenue) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Top Selling Products</h2>
            </div>
            <p className="text-sm text-muted-foreground text-center py-8">No sales data yet</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/retailer/products/create"
          className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 hover:bg-accent transition-colors group"
        >
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Plus className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Add New Product</p>
            <p className="text-xs text-muted-foreground">List a new item for sale</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
        </Link>
        <Link
          href="/retailer/orders"
          className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 hover:bg-accent transition-colors group"
        >
          <div className="flex size-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Eye className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">View All Orders</p>
            <p className="text-xs text-muted-foreground">Manage your order queue</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
        </Link>
        <Link
          href="/retailer/analytics"
          className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 hover:bg-accent transition-colors group"
        >
          <div className="flex size-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <BarChart3 className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">View Analytics</p>
            <p className="text-xs text-muted-foreground">Detailed performance insights</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Recent Orders</h2>
            <Link
              href="/retailer/orders"
              className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
            >
              View all <ArrowRight className="size-3" />
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-2">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {order.user?.name ?? "Customer"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                        STATUS_COLORS[order.orderStatus] ?? "bg-muted text-muted-foreground",
                      )}
                    >
                      {order.orderStatus}
                    </span>
                    <span className="text-sm font-medium">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Inventory Summary */}
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Inventory Summary</h2>
            <Link
              href="/retailer/products"
              className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
            >
              View all <ArrowRight className="size-3" />
            </Link>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 text-green-600 dark:text-green-400" />
                <span className="text-sm">Active Products</span>
              </div>
              <span className="text-sm font-semibold">{stats?.activeProducts ?? 0}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-red-600 dark:text-red-400" />
                <span className="text-sm">Out of Stock</span>
              </div>
              <span className="text-sm font-semibold">{stats?.outOfStock ?? 0}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-amber-600 dark:text-amber-400" />
                <span className="text-sm">Pending Approval</span>
              </div>
              <span className="text-sm font-semibold">{stats?.pendingApproval ?? 0}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Package className="size-4 text-muted-foreground" />
                <span className="text-sm">Total Products</span>
              </div>
              <span className="text-sm font-semibold">{stats?.totalProducts ?? 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
