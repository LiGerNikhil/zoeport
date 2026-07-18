"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Users, Shield, ShieldOff, Trash2, ChevronDown, MoreHorizontal, Mail, Phone, Calendar, ShoppingBag, IndianRupee, ChevronLeft, ChevronRight, AlertCircle, X, UserPlus, Ban, CheckCircle, Eye } from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { UserDetailPanel } from "./user-detail-panel"

interface AdminUser {
  _id: string
  name: string
  email: string
  phone: string
  role: "customer" | "admin"
  isActive: boolean
  addressCount: number
  orderCount: number
  totalSpent: number
  createdAt: string
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

export function UsersList() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState("")
  const [updating, setUpdating] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, roleFilter])

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams()
      if (debouncedSearch) params.set("search", debouncedSearch)
      if (roleFilter) params.set("role", roleFilter)
      params.set("page", String(page))
      params.set("limit", "10")

      const res = await fetch(`/api/admin/users?${params}`)
      if (!res.ok) throw new Error("Failed to fetch users")
      const data = await res.json()
      setUsers(data.users)
      setTotal(data.total)
      setTotalPages(data.totalPages)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users")
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, roleFilter, page])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  async function toggleRole(userId: string, currentRole: string) {
    setUpdating(userId)
    const newRole = currentRole === "admin" ? "customer" : "admin"
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      })
      if (res.ok) {
        setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u)))
      }
    } catch { /* silent */ }
    finally { setUpdating(null) }
  }

  async function toggleActive(userId: string, current: boolean) {
    setUpdating(userId)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !current }),
      })
      if (res.ok) {
        setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isActive: !current } : u)))
      }
    } catch { /* silent */ }
    finally { setUpdating(null) }
  }

  async function deleteUser(userId: string) {
    if (!confirm("Are you sure you want to delete this user?")) return
    setUpdating(userId)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" })
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u._id !== userId))
        setTotal((prev) => prev - 1)
      }
    } catch { /* silent */ }
    finally { setUpdating(null) }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {["", "customer", "admin"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95",
                roleFilter === r
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-surface text-muted-foreground hover:bg-accent",
              )}
            >
              {r === "" ? "All" : r === "customer" ? "Customers" : "Admins"}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Count */}
      <p className="text-xs text-muted-foreground">{total} user{total !== 1 ? "s" : ""}</p>

      {/* Desktop: Table */}
      <div className="hidden md:block rounded-xl border border-border bg-surface shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/50">
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">User</th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Contact</th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Role</th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Orders</th>
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Spent</th>
                <th className="text-left px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Joined</th>
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-muted rounded animate-pulse" style={{ width: `${40 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Users className="size-8 opacity-30" />
                      <p className="text-sm">No users found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate">{user.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {user.phone && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Phone className="size-3" /> {user.phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="size-3" /> {user.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleRole(user._id, user.role)}
                        disabled={updating === user._id}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-all active:scale-95",
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200"
                            : "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200",
                        )}
                      >
                        {user.role === "admin" ? <Shield className="size-3" /> : <Users className="size-3" />}
                        {user.role}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(user._id, user.isActive)}
                        disabled={updating === user._id}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-all active:scale-95",
                          user.isActive
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-red-100 text-red-700 border-red-200",
                        )}
                      >
                        {user.isActive ? <CheckCircle className="size-3" /> : <Ban className="size-3" />}
                        {user.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="flex items-center justify-end gap-1 text-sm font-medium">
                        <ShoppingBag className="size-3 text-muted-foreground/50" />
                        {user.orderCount}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium">
                      {formatCurrency(user.totalSpent)}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedUserId(user._id)}
                          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                        >
                          <Eye className="size-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteUser(user._id)}
                          disabled={updating === user._id}
                          className="inline-flex items-center gap-1 text-xs text-destructive hover:bg-destructive/5 rounded-lg px-2 py-1.5 transition-colors active:scale-95"
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile: Cards */}
      <div className="md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border bg-surface p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-muted" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-48 bg-muted rounded" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-muted rounded-full" />
                <div className="h-6 w-16 bg-muted rounded-full" />
              </div>
            </div>
          ))
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Users className="size-10 mb-2 opacity-30" />
            <p className="text-sm">No users found</p>
          </div>
        ) : (
          users.map((user) => (
            <motion.div
              key={user._id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => toggleRole(user._id, user.role)}
                    disabled={updating === user._id}
                    className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors"
                  >
                    {user.role === "admin" ? <Shield className="size-4 text-purple-600" /> : <Users className="size-4 text-blue-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteUser(user._id)}
                    disabled={updating === user._id}
                    className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-destructive/5 transition-colors"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {user.phone && (
                  <span className="flex items-center gap-1"><Phone className="size-3" />{user.phone}</span>
                )}
                <span className="flex items-center gap-1"><Calendar className="size-3" />{formatDate(user.createdAt)}</span>
                <span className="flex items-center gap-1"><ShoppingBag className="size-3" />{user.orderCount} orders</span>
                <span className="flex items-center gap-1"><IndianRupee className="size-3" />{formatCurrency(user.totalSpent)}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium border",
                  user.role === "admin"
                    ? "bg-purple-50 text-purple-700 border-purple-200"
                    : "bg-blue-50 text-blue-700 border-blue-200",
                )}>
                  {user.role === "admin" ? <ShieldOff className="size-3" /> : <Users className="size-3" />}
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
                <button
                  type="button"
                  onClick={() => setSelectedUserId(user._id)}
                  className="ml-auto flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-[10px] font-medium text-muted-foreground hover:bg-accent transition-colors active:scale-95"
                >
                  <Eye className="size-3" />
                  View
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const start = Math.max(1, Math.min(page - 2, totalPages - 4))
              const num = start + i
              if (num > totalPages) return null
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg text-xs font-medium transition-colors",
                    num === page
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border hover:bg-accent",
                  )}
                >
                  {num}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      <UserDetailPanel userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
    </div>
  )
}
