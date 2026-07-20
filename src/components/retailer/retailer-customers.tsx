"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Users,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  ShoppingBag,
  Calendar,
  TrendingUp,
  UserPlus,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"

interface Customer {
  _id: string
  name: string
  email: string
  phone?: string
  totalOrders: number
  lastOrderDate?: string
  totalSpend: number
}

interface CustomerOrder {
  _id: string
  orderNumber: string
  itemCount: number
  total: number
  orderStatus: string
  createdAt: string
}

export function RetailerCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
        search: debouncedSearch,
      })
      const res = await fetch(`/api/retailer/customers?${params}`)
      if (!res.ok) throw new Error("Failed to fetch customers")
      const data = await res.json()
      setCustomers(data.customers ?? [])
      setTotal(data.total ?? 0)
      setTotalPages(data.totalPages ?? 1)
    } catch {
      setError("Failed to load customers")
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  useEffect(() => {
    if (!selectedCustomer) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedCustomer(null)
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [selectedCustomer])

  async function openCustomerOrders(customer: Customer) {
    setSelectedCustomer(customer)
    setOrdersLoading(true)
    setCustomerOrders([])
    try {
      const params = new URLSearchParams({
        customerId: customer._id,
        limit: "50",
      })
      const res = await fetch(`/api/retailer/customers?${params}`)
      if (res.ok) {
        const data = await res.json()
        setCustomerOrders(data.orders ?? [])
      }
    } catch {
      /* silent */
    } finally {
      setOrdersLoading(false)
    }
  }

  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    processing: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    shipped: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
    delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const newThisMonth = customers.filter((c) => {
    if (!c.lastOrderDate) return false
    const d = new Date(c.lastOrderDate)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length

  const repeatCustomers = customers.filter((c) => c.totalOrders > 1).length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold">Customers</h1>
        <p className="text-sm text-muted-foreground">{total} customers</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <Users className="size-4 mx-auto mb-1 text-muted-foreground" />
          <p className="text-lg font-bold">{total}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <UserPlus className="size-4 mx-auto mb-1 text-muted-foreground" />
          <p className="text-lg font-bold">{newThisMonth}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">New This Month</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-3 text-center">
          <TrendingUp className="size-4 mx-auto mb-1 text-muted-foreground" />
          <p className="text-lg font-bold">{repeatCustomers}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Repeat</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-shadow"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Customers list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description={search ? "Try a different search term" : "Customers will appear here once they place orders"}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-border bg-background overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Customer</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Email</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Phone</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Orders</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Last Order</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Total Spend</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium">{customer.name}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{customer.email}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{customer.phone ?? "—"}</td>
                    <td className="px-4 py-3 text-sm">{customer.totalOrders}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {customer.lastOrderDate ? formatDate(customer.lastOrderDate) : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(customer.totalSpend)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => openCustomerOrders(customer)}
                          className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                        >
                          <ShoppingBag className="size-3.5" />
                          View Orders
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {customers.map((customer) => (
              <button
                key={customer._id}
                type="button"
                onClick={() => openCustomerOrders(customer)}
                className="w-full text-left rounded-xl border border-border bg-background p-4 active:bg-muted/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-medium">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">{customer.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{customer.totalOrders} orders</span>
                  <span className="text-sm font-semibold text-foreground">{formatCurrency(customer.totalSpend)}</span>
                </div>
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

      {/* Customer Orders Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedCustomer(null)} />
          <div className="relative w-full max-w-lg bg-background shadow-xl overflow-y-auto animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-4">
              <div>
                <h2 className="text-sm font-bold">{selectedCustomer.name}</h2>
                <p className="text-xs text-muted-foreground">{selectedCustomer.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="flex size-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Customer Stats */}
            <div className="px-5 py-4 border-b border-border">
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <p className="text-lg font-bold">{selectedCustomer.totalOrders}</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Orders</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">{formatCurrency(selectedCustomer.totalSpend)}</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Spend</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">
                    {selectedCustomer.lastOrderDate ? formatDate(selectedCustomer.lastOrderDate) : "—"}
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase">Last Order</p>
                </div>
              </div>
            </div>

            {/* Orders List */}
            <div className="p-5">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Orders</h3>
              {ordersLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
                  ))}
                </div>
              ) : customerOrders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No orders"
                  description="This customer hasn't placed any orders with you yet"
                  compact
                />
              ) : (
                <div className="space-y-3">
                  {customerOrders.map((order) => (
                    <div key={order._id} className="rounded-xl border border-border p-4">
                      <div className="flex items-start justify-between mb-1">
                        <p className="text-sm font-medium text-primary">{order.orderNumber}</p>
                        <span className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                          STATUS_COLORS[order.orderStatus] ?? "bg-muted text-muted-foreground",
                        )}>
                          {order.orderStatus}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="size-3" />
                          {formatDate(order.createdAt)}
                          <span>·</span>
                          <span>{order.itemCount} items</span>
                        </div>
                        <span className="text-sm font-semibold text-foreground">{formatCurrency(order.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
