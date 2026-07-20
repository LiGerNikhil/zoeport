"use client"

import { useState } from "react"
import { signOut, useSession } from "next-auth/react"
import { motion } from "framer-motion"
import { MapPin, Package, LogOut, User, ChevronRight } from "lucide-react"
import { springStiff } from "@/lib/motion"
import { Container } from "@/components/layout/container"
import { AddressList } from "./address-list"
import { OrderHistory } from "./order-history"

type Tab = "orders" | "addresses"

export function ProfilePage() {
  const { data: session } = useSession()
  const [tab, setTab] = useState<Tab>("orders")

  const user = session?.user

  return (
    <Container className="py-6 space-y-6">
      {/* Profile header */}
      <div className="flex items-center gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground min-w-[44px] min-h-[44px]">
          {user?.name?.charAt(0) ?? "U"}
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-bold">{user?.name ?? "User"}</h1>
          <p className="text-sm text-muted-foreground truncate">
            {user?.email ?? ""}
          </p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex rounded-xl border border-border bg-surface p-1">
        {[
          { key: "orders" as Tab, label: "Orders", icon: Package },
          { key: "addresses" as Tab, label: "Addresses", icon: MapPin },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-medium transition-colors ${
              tab === t.key ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {tab === t.key && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 rounded-lg bg-background shadow-sm"
                transition={springStiff}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <t.icon className="size-4" />
              {t.label}
            </span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {tab === "orders" ? <OrderHistory /> : <AddressList />}
      </motion.div>

      {/* Logout */}
      <button
        type="button"
        onClick={async () => { await signOut({ redirect: false }); window.location.href = "/" }}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/20 py-3 text-sm font-medium text-destructive hover:bg-destructive/5 active:scale-[0.98] transition-all"
      >
        <LogOut className="size-4" />
        Sign Out
      </button>
    </Container>
  )
}
