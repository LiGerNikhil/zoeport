"use client"

import { useState, useEffect, useCallback, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { useSession } from "next-auth/react"
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Grid3X3,
  Users,
  Settings,
  ImageIcon,
  Store,
  UserPlus,
  ChevronLeft,
  Menu,
  X,
  Bell,
  LogOut,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { signOut } from "next-auth/react"
import { springSlideIn } from "@/lib/motion"

interface NavItem {
  label: string
  href: string
  icon: typeof LayoutDashboard
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Categories", href: "/admin/categories", icon: Grid3X3 },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Retailers", href: "/admin/retailers", icon: Store },
  { label: "Create Retailer", href: "/admin/retailers/create", icon: UserPlus },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon },
  { label: "Settings", href: "/admin/settings", icon: Settings },
]

export function AdminLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [newOrders, setNewOrders] = useState(0)
  const [profileOpen, setProfileOpen] = useState(false)

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats")
      if (res.ok) {
        const data = await res.json()
        setNewOrders(data.newOrders ?? 0)
      }
    } catch {
      /* silent */
    }
  }, [])

  useEffect(() => {
    fetchStats()
    const id = setInterval(fetchStats, 30_000)
    return () => clearInterval(id)
  }, [fetchStats])

  function closeMobileNav() {
    setMobileNavOpen(false)
  }

  const activeItem = navItems
    .filter((item) => {
      if (item.href === "/admin") return pathname === "/admin"
      return pathname === item.href || pathname.startsWith(item.href + "/")
    })
    .sort((a, b) => b.href.length - a.href.length)[0]

  return (
    <div className="flex min-h-dvh bg-surface-secondary">
      {/* ── Desktop sidebar ── */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-border bg-background transition-all duration-300",
          sidebarOpen ? "w-56" : "w-16",
        )}
      >
        {/* Logo + toggle */}
        <div className="flex h-14 items-center justify-between px-3 border-b border-border shrink-0">
          {sidebarOpen && (
            <Link href="/admin" className="text-sm font-bold tracking-tight">
              Zoeport<span className="text-primary"> Admin</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-lg hover:bg-accent active:scale-90 transition-all"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <ChevronLeft
              className={cn(
                "size-4 text-muted-foreground transition-transform duration-300",
                !sidebarOpen && "rotate-180",
              )}
            />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeItem?.href === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all active:scale-[0.97]",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  !sidebarOpen && "justify-center px-0",
                )}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className="size-5 shrink-0" />
                {sidebarOpen && (
                  <span className="truncate">{item.label}</span>
                )}
                {sidebarOpen && item.label === "Orders" && newOrders > 0 && (
                  <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-destructive text-[11px] font-bold text-destructive-foreground">
                    {newOrders > 9 ? "9+" : newOrders}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* User section at bottom */}
        <div className="border-t border-border p-3">
          {sidebarOpen ? (
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {session?.user?.name?.charAt(0) ?? "A"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {session?.user?.name ?? "Admin"}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {session?.user?.email ?? ""}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => { await signOut({ redirect: false }); window.location.href = "/" }}
                className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-md hover:bg-accent text-muted-foreground hover:text-destructive transition-colors"
                aria-label="Sign out"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {session?.user?.name?.charAt(0) ?? "A"}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* ── Top header bar ── */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 backdrop-blur-lg px-4 shrink-0">
          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="flex md:hidden size-9 items-center justify-center rounded-lg hover:bg-accent active:scale-90 transition-all"
            aria-label="Open navigation"
          >
            <Menu className="size-5" />
          </button>

          {/* Page title */}
          <h1 className="text-sm font-bold truncate flex-1">
            {activeItem?.label ?? "Admin"}
          </h1>

          {/* Spacer on desktop to keep things right-aligned */}
          <div className="hidden md:block flex-1" />

          {/* New orders badge */}
          {newOrders > 0 && (
            <Link
              href="/admin/orders"
              className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary active:scale-95 transition-transform"
            >
              <Bell className="size-3.5" />
              {newOrders} new
            </Link>
          )}

          {/* Desktop profile dropdown */}
          <div className="hidden md:relative md:block">
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-accent active:scale-[0.97] transition-all min-h-[44px]"
            >
              <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {session?.user?.name?.charAt(0) ?? "A"}
              </div>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setProfileOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute right-0 top-full mt-1 z-50 w-48 rounded-xl border border-border bg-background shadow-lg overflow-hidden"
                  >
                    <div className="px-3 py-2.5 border-b border-border">
                      <p className="text-sm font-medium truncate">
                        {session?.user?.name ?? "Admin"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {session?.user?.email ?? ""}
                      </p>
                    </div>
                    <Link
                      href="/admin/settings"
                      className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent"
                      onClick={() => setProfileOpen(false)}
                    >
                      <Settings className="size-4" />
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={async () => { await signOut({ redirect: false }); window.location.href = "/" }}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-destructive hover:bg-accent"
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* ── Page content ── */}
        <main className="flex-1 p-5 md:p-6 overflow-y-auto">
          {children}
        </main>

        {/* ── Mobile/tablet bottom tab bar ── */}
        <nav className="md:hidden flex border-t border-border bg-background safe-padding-x pb-[env(safe-area-inset-bottom,0px)]">
          {navItems.slice(0, 5).map((item) => {
            const isActive = activeItem?.href === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors relative min-h-[44px]",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                <div className="relative">
                  <Icon className="size-5" />
                  {item.label === "Orders" && newOrders > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                      {newOrders > 9 ? "9+" : newOrders}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-muted-foreground min-h-[44px]"
          >
            <Menu className="size-5" />
            <span>More</span>
          </button>
        </nav>
      </div>

      {/* ── Mobile slide-over nav ── */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              key="admin-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 md:hidden"
              onClick={closeMobileNav}
            />
            <motion.aside
              key="admin-mobile-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={springSlideIn}
              className="fixed left-0 top-0 z-50 flex h-full w-72 flex-col bg-background shadow-xl md:hidden safe-padding-y"
            >
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <span className="text-sm font-bold tracking-tight">
                  Zoeport<span className="text-primary"> Admin</span>
                </span>
                <button
                  type="button"
                  onClick={closeMobileNav}
                  className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
                  aria-label="Close navigation"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="h-px bg-border mx-4" />

              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
                {navItems.map((item) => {
                  const isActive = activeItem?.href === item.href
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobileNav}
                      className={cn(
                        "flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium transition-all active:scale-[0.98]",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-accent",
                      )}
                    >
                      <Icon className="size-5" />
                      {item.label}
                      {item.label === "Orders" && newOrders > 0 && (
                        <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                          {newOrders > 9 ? "9+" : newOrders}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>

              <div className="border-t border-border px-3 py-4 space-y-0.5">
                <Link
                  href="/"
                  onClick={closeMobileNav}
                  className="flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium hover:bg-accent min-h-[44px]"
                >
                  <LayoutDashboard className="size-5 text-muted-foreground" />
                  View Store
                </Link>
                <button
                  type="button"
                  onClick={async () => { await signOut({ redirect: false }); window.location.href = "/" }}
                  className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium text-destructive hover:bg-accent min-h-[44px]"
                >
                  <LogOut className="size-5" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
