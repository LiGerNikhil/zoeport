"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Settings,
  Store,
  Percent,
  IndianRupee,
  Bell,
  BellOff,
  ShoppingBag,
  Package,
  Wallet,
  Tag,
  Shield,
  Calendar,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface RetailerData {
  businessName: string
  commissionRate: number
  status: string
  createdAt: string
}

interface ToggleItem {
  key: string
  label: string
  icon: typeof Bell
  description: string
  defaultOn: boolean
}

const NOTIFICATION_TOGGLES: ToggleItem[] = [
  { key: "new_order", label: "New Order Alerts", icon: ShoppingBag, description: "Get notified when a new order is placed", defaultOn: true },
  { key: "stock", label: "Stock Alerts", icon: Package, description: "Alerts when inventory is low", defaultOn: false },
  { key: "payout", label: "Payout Alerts", icon: Wallet, description: "Notifications for payout processing", defaultOn: true },
  { key: "product_status", label: "Product Status Alerts", icon: Tag, description: "Updates on product approval/rejection", defaultOn: true },
]

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  under_review: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  suspended: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
}

function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-primary" : "bg-input",
      )}
    >
      <span
        className={cn(
          "pointer-events-none block size-4 rounded-full bg-background shadow-lg ring-0 transition-transform",
          checked ? "translate-x-4" : "translate-x-0.5",
        )}
      />
    </button>
  )
}

export function RetailerSettings() {
  const [data, setData] = useState<RetailerData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [toggles, setToggles] = useState<Record<string, boolean>>({})

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/retailer/profile")
      if (!res.ok) throw new Error("Failed to fetch profile")
      const json = await res.json()
      setData(json.retailer)
    } catch {
      setError("Failed to load settings")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    const initial: Record<string, boolean> = {}
    NOTIFICATION_TOGGLES.forEach((t) => {
      initial[t.key] = t.defaultOn
    })
    setToggles(initial)
  }, [])

  const toggleKey = (key: string) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-3xl">
        <div className="h-8 w-40 rounded-lg bg-muted" />
        <div className="h-48 rounded-xl bg-muted" />
        <div className="h-64 rounded-xl bg-muted" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <button type="button" onClick={fetchData} className="mt-3 text-sm font-medium text-primary hover:underline">
            Retry
          </button>
        </div>
      </div>
    )
  }

  const statusColor = data ? (STATUS_COLORS[data.status] ?? "bg-muted text-muted-foreground") : ""

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-lg font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your store and account preferences</p>
      </div>

      {/* Store Settings */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center gap-2 mb-4">
          <Store className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Store Settings</h2>
        </div>
        <div className="divide-y divide-border">
          <div className="flex items-start gap-3 py-3">
            <Store className="size-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Store Name</p>
              <p className="text-sm font-medium">{data?.businessName || "—"}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 py-3">
            <Percent className="size-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Default Commission</p>
              <p className="text-sm font-medium">{data?.commissionRate ?? "—"}%</p>
            </div>
          </div>
          <div className="flex items-start gap-3 py-3">
            <IndianRupee className="size-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Currency Display</p>
              <p className="text-sm font-medium">INR (₹)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Notification Preferences</h2>
        </div>
        <div className="divide-y divide-border">
          {NOTIFICATION_TOGGLES.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <item.icon className="size-4 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
              </div>
              <Toggle
                checked={!!toggles[item.key]}
                onChange={() => toggleKey(item.key)}
              />
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Notification preferences are saved locally for now.
        </p>
      </div>

      {/* Account */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Account</h2>
        </div>
        <div className="divide-y divide-border">
          <div className="flex items-start gap-3 py-3">
            <Shield className="size-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Account Type</p>
              <p className="text-sm font-medium">Retailer</p>
            </div>
          </div>
          <div className="flex items-start gap-3 py-3">
            <Shield className="size-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Status</p>
              {data?.status && (
                <span className={cn("mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", statusColor)}>
                  {data.status.replace("_", " ")}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-start gap-3 py-3">
            <Calendar className="size-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Member Since</p>
              <p className="text-sm font-medium">
                {data?.createdAt
                  ? new Date(data.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
                  : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
