import { getDashboardData } from "@/lib/db/queries/admin"
import { IndianRupee, ShoppingCart, Package, Users, TrendingUp, AlertCircle, BarChart3, Inbox, Activity, Clock, UserPlus } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import { formatCurrency } from "@/lib/utils"

function formatNumber(n: number) {
  return new Intl.NumberFormat("en-US").format(n)
}

/* ── Card component ── */

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  trend,
  color,
}: {
  title: string
  value: string
  sub?: string
  icon: typeof IndianRupee
  trend?: { value: string; positive: boolean }
  color: string
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 space-y-1.5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </span>
        <div className={`flex size-8 items-center justify-center rounded-lg ${color}`}>
          <Icon className="size-4 text-white" />
        </div>
      </div>
      <p className="text-xl font-bold">{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      {trend && (
        <p
          className={`flex items-center gap-1 text-xs font-medium ${
            trend.positive ? "text-success" : "text-destructive"
          }`}
        >
          <TrendingUp
            className={`size-3 ${trend.positive ? "" : "rotate-180"}`}
          />
          {trend.value}
        </p>
      )}
    </div>
  )
}

/* ── Status badge ── */

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped: "bg-cyan-100 text-cyan-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
}

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] ?? "bg-muted text-muted-foreground"
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize ${color}`}
    >
      {status}
    </span>
  )
}

/* ── Bar chart ── */

function CategorySalesChart({
  data,
}: {
  data: { name: string; sales: number; count: number }[]
}) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48">
        <EmptyState icon={BarChart3} title="No sales data yet" compact />
      </div>
    )
  }

  const maxSales = Math.max(...data.map((d) => d.sales))
  const barMaxHeight = 160

  return (
    <div className="flex items-end gap-2 h-48">
      {data.map((item) => {
        const pct = maxSales > 0 ? item.sales / maxSales : 0
        const height = Math.max(8, pct * barMaxHeight)
        return (
          <div
            key={item.name}
            className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end"
          >
            <span className="text-[10px] font-medium text-foreground">
              {formatCurrency(item.sales)}
            </span>
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-primary-600 to-primary-400 transition-all"
              style={{ height }}
              title={`${item.name}: ${formatCurrency(item.sales)} (${item.count} orders)`}
            />
            <span className="text-[10px] text-muted-foreground truncate w-full text-center leading-tight">
              {item.name}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/* ── Main page ── */

export default async function AdminDashboardPage() {
  const data = await getDashboardData()

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Store overview &amp; performance
        </p>
      </div>

      {/* ── Aggregate cards ── */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          title="Revenue"
          value={formatCurrency(data.revenue.total)}
          sub={`${formatCurrency(data.revenue.paid)} collected`}
          icon={IndianRupee}
          color="bg-success"
        />
        <StatCard
          title="Orders"
          value={formatNumber(data.orders.total)}
          sub={`${data.orders.active} active`}
          icon={ShoppingCart}
          color="bg-primary"
        />
        <StatCard
          title="Products"
          value={formatNumber(data.products.total)}
          sub={
            data.products.outOfStock > 0
              ? `${data.products.outOfStock} out of stock`
              : "All in stock"
          }
          icon={Package}
          color="bg-info"
          trend={
            data.products.outOfStock > 0
              ? { value: `${data.products.outOfStock} need restock`, positive: false }
              : undefined
          }
        />
        <StatCard
          title="Customers"
          value={formatNumber(data.customers.total)}
          sub={`${data.customers.newThisMonth} new this month`}
          icon={Users}
          color="bg-warning"
        />
      </div>

      {/* ── Category sales chart + Active orders ── */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Chart — spans 2 cols on desktop */}
        <div className="md:col-span-2 rounded-xl border border-border bg-surface p-4 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Category-wise Sales</h2>
            <span className="text-[10px] text-muted-foreground">
              Top {data.categorySales.length} categories
            </span>
          </div>
          <CategorySalesChart data={data.categorySales} />
        </div>

        {/* Active orders card */}
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
          <h2 className="text-sm font-bold">Active Orders</h2>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-bold">{data.orders.active}</span>
            <span className="text-sm text-muted-foreground mb-1">
              need attention
            </span>
          </div>
          <div className="space-y-1.5">
            {["pending", "confirmed", "processing"].map((status) => {
              const count = data.orders.byStatus[status] ?? 0
              if (count === 0) return null
              return (
                <div
                  key={status}
                  className="flex items-center justify-between text-sm"
                >
                  <StatusBadge status={status} />
                  <span className="font-medium">{count}</span>
                </div>
              )
            })}
          </div>
          {data.orders.active === 0 && (
            <EmptyState icon={Inbox} title="No pending orders" description="All caught up!" compact />
          )}
        </div>
      </div>

      {/* ── Order breakdown + Recent orders ── */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Order status breakdown */}
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
          <h2 className="text-sm font-bold">Order Breakdown</h2>
          <div className="space-y-2">
            {Object.entries(data.orders.byStatus).map(([status, count]) => (
              <div key={status} className="flex items-center gap-3">
                <StatusBadge status={status} />
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width:
                        data.orders.total > 0
                          ? `${(count / data.orders.total) * 100}%`
                          : "0%",
                    }}
                  />
                </div>
                <span className="text-sm font-medium w-8 text-right">
                  {count}
                </span>
              </div>
            ))}
            {Object.keys(data.orders.byStatus).length === 0 && (
              <EmptyState icon={Inbox} title="No orders yet" compact />
            )}
          </div>
        </div>

        {/* Quick stats */}
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
          <h2 className="text-sm font-bold">Quick Stats</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-surface-secondary p-3 space-y-1">
              <p className="text-xs text-muted-foreground">Avg Order Value</p>
              <p className="text-lg font-bold">
                {formatCurrency(data.revenue.avgOrderValue)}
              </p>
            </div>
            <div className="rounded-lg bg-surface-secondary p-3 space-y-1">
              <p className="text-xs text-muted-foreground">Pending Revenue</p>
              <p className="text-lg font-bold">
                {formatCurrency(data.revenue.pending)}
              </p>
            </div>
            <div className="rounded-lg bg-surface-secondary p-3 space-y-1">
              <p className="text-xs text-muted-foreground">Out of Stock</p>
              <p className="text-lg font-bold flex items-center gap-1.5">
                {data.products.outOfStock}
                {data.products.outOfStock > 0 && (
                  <AlertCircle className="size-4 text-destructive" />
                )}
              </p>
            </div>
            <div className="rounded-lg bg-surface-secondary p-3 space-y-1">
              <p className="text-xs text-muted-foreground">Low Stock</p>
              <p className="text-lg font-bold">
                {data.products.lowStock}
              </p>
            </div>
            <div className="rounded-lg bg-surface-secondary p-3 space-y-1">
              <p className="text-xs text-muted-foreground">New Customers</p>
              <p className="text-lg font-bold">
                {data.customers.newThisMonth}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Monthly trend chart ── */}
      {data.monthlyTrend.length > 1 && (
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Monthly Revenue Trend</h2>
            <Activity className="size-4 text-muted-foreground/50" />
          </div>
          <div className="flex items-end gap-2 h-32">
            {(() => {
              const maxRev = Math.max(...data.monthlyTrend.map((m) => m.revenue))
              return data.monthlyTrend.map((m) => {
                const pct = maxRev > 0 ? m.revenue / maxRev : 0
                const height = Math.max(6, pct * 112)
                return (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[9px] font-medium text-muted-foreground">
                      {formatCurrency(m.revenue)}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-primary-600 to-primary-400 transition-all"
                      style={{ height }}
                    />
                    <span className="text-[9px] text-muted-foreground truncate w-full text-center leading-tight">
                      {m.month.split(" ")[0]}
                    </span>
                  </div>
                )
              })
            })()}
          </div>
        </div>
      )}

      {/* ── Recent orders + Recent users grid ── */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent orders */}
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Recent Orders</h2>
            <span className="text-[10px] text-muted-foreground">
              Last {data.recentOrders.length}
            </span>
          </div>
          {data.recentOrders.length > 0 ? (
            <div className="divide-y divide-border">
              {data.recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.userName && <>{order.userName} · </>}
                      {order.itemCount} item{order.itemCount !== 1 ? "s" : ""} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={order.orderStatus} />
                    <span className="font-medium">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Inbox} title="No orders yet" compact />
          )}
        </div>

        {/* Recent users */}
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">New Customers</h2>
            <UserPlus className="size-4 text-muted-foreground/50" />
          </div>
          {data.recentUsers.length > 0 ? (
            <div className="divide-y divide-border">
              {data.recentUsers.map((u) => (
                <div key={u._id} className="flex items-center gap-3 py-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0 flex items-center gap-1">
                    <Clock className="size-3" />
                    {new Date(u.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={UserPlus} title="No customers yet" compact />
          )}
        </div>
      </div>
    </div>
  )
}
