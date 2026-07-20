"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Bell,
  CheckCircle,
  XCircle,
  ShoppingCart,
  AlertTriangle,
  Wallet,
  ChevronLeft,
  ChevronRight,
  CheckCheck,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"

interface Notification {
  _id: string
  title: string
  message: string
  type: string
  read: boolean
  link?: string
  createdAt: string
}

const TYPE_ICONS: Record<string, typeof Bell> = {
  general: Bell,
  approved: CheckCircle,
  rejected: XCircle,
  order: ShoppingCart,
  stock: AlertTriangle,
  payout: Wallet,
}

const TYPE_COLORS: Record<string, string> = {
  general: "bg-blue-500/10 text-blue-600",
  approved: "bg-green-500/10 text-green-600",
  rejected: "bg-red-500/10 text-red-600",
  order: "bg-purple-500/10 text-purple-600",
  stock: "bg-amber-500/10 text-amber-600",
  payout: "bg-emerald-500/10 text-emerald-600",
}

const FILTER_TABS = ["all", "unread", "read"]

function timeAgo(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = Math.floor((now - then) / 1000)
  if (diff < 60) return "Just now"
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 172800) return "Yesterday"
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
}

export function RetailerNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [total, setTotal] = useState(0)
  const [totalUnread, setTotalUnread] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchNotifications = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: "20" })
      if (filter === "unread") params.set("read", "false")
      if (filter === "read") params.set("read", "true")
      const res = await fetch(`/api/retailer/notifications?${params}`)
      if (!res.ok) throw new Error("Failed to fetch notifications")
      const data = await res.json()
      setNotifications(data.notifications ?? [])
      setTotal(data.total ?? 0)
      setTotalUnread(data.totalUnread ?? 0)
      setTotalPages(data.totalPages ?? 1)
    } catch {
      setError("Failed to load notifications")
    } finally {
      setLoading(false)
    }
  }, [page, filter])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  async function handleMarkRead(ids: string[]) {
    try {
      const res = await fetch("/api/retailer/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      })
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (ids.includes(n._id) ? { ...n, read: true } : n)),
        )
        setTotalUnread((prev) => Math.max(0, prev - ids.length))
      }
    } catch {
      /* silent */
    }
  }

  async function handleMarkAllRead() {
    try {
      const res = await fetch("/api/retailer/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      })
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        setTotalUnread(0)
      }
    } catch {
      /* silent */
    }
  }

  function handleClick(notification: Notification) {
    if (!notification.read) {
      handleMarkRead([notification._id])
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {totalUnread > 0 ? `${totalUnread} unread` : "All caught up"}
          </p>
        </div>
        {totalUnread > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
          >
            <CheckCheck className="size-3.5" />
            Mark All as Read
          </button>
        )}
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Filter tabs */}
      <div className="flex gap-1 rounded-xl border border-border bg-background p-1">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => { setFilter(tab); setPage(1) }}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              filter === tab
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent",
            )}
          >
            {tab}
            {tab === "unread" && totalUnread > 0 && (
              <span className="ml-1.5 inline-flex size-4 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold">
                {totalUnread > 99 ? "99+" : totalUnread}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description={filter !== "all" ? "Try a different filter" : "You're all caught up!"}
          compact
        />
      ) : (
        <>
          <div className="space-y-2">
            {notifications.map((n) => {
              const Icon = TYPE_ICONS[n.type] ?? Bell
              const iconColor = TYPE_COLORS[n.type] ?? "bg-muted text-muted-foreground"
              const Wrapper = n.link ? "a" : "button"
              const wrapperProps = n.link
                ? { href: n.link }
                : { type: "button" as const, onClick: () => handleClick(n) }

              return (
                <div key={n._id} className="relative">
                  <Wrapper
                    {...wrapperProps}
                    className={cn(
                      "w-full text-left flex items-start gap-3 rounded-xl border border-border bg-background p-4 transition-colors hover:bg-muted/30",
                      !n.read && "border-l-2 border-l-primary",
                    )}
                  >
                    <div className={cn("flex size-9 items-center justify-center rounded-lg shrink-0", iconColor)}>
                      <Icon className="size-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn("text-sm", n.read ? "font-normal" : "font-semibold")}>{n.title}</p>
                        {!n.read && (
                          <span className="size-2 rounded-full bg-primary shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(n.createdAt)}</p>
                    </div>
                  </Wrapper>
                </div>
              )
            })}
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
    </div>
  )
}
