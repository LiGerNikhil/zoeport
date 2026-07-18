"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, LayoutGrid, Search, ShoppingBag } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { cn } from "@/lib/utils"

interface BottomNavbarProps {
  onSearchOpen: () => void
}

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/categories", label: "Categories", icon: LayoutGrid },
] as const

export function BottomNavbar({ onSearchOpen }: BottomNavbarProps) {
  const pathname = usePathname()
  const { itemCount } = useCart()

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background md:hidden safe-padding-bottom">
      <div className="flex items-center justify-around h-14">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-5" />
              <span className="text-[10px] font-medium leading-none">{label}</span>
            </Link>
          )
        })}

        <button
          type="button"
          onClick={onSearchOpen}
          className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg text-muted-foreground hover:text-foreground transition-colors"
        >
          <Search className="size-5" />
          <span className="text-[10px] font-medium leading-none">Search</span>
        </button>

        <Link
          href="/checkout"
          className={cn(
            "relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg transition-colors",
            pathname === "/checkout"
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <div className="relative">
            <ShoppingBag className="size-5" />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground leading-none">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium leading-none">Cart</span>
        </Link>
      </div>
    </nav>
  )
}
