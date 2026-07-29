"use client"

import { useState, type ReactNode } from "react"
import { CartProvider } from "@/lib/cart-context"
import { WishlistProvider } from "@/lib/wishlist-context"
import { LocationProvider } from "@/lib/location-context"
import { Header } from "./header"
import { SlideDrawer } from "./slide-drawer"
import { BottomNavbar } from "./bottom-navbar"
import { CartDrawer } from "@/components/customer/cart-drawer"
import { SearchOverlay } from "@/components/customer/search-overlay"
import { LocationPrompt } from "@/components/customer/location-prompt"
import { Footer } from "./footer"

export function SiteLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <LocationProvider>
      <CartProvider>
        <WishlistProvider>
          <Header
            onMenuToggle={() => setMenuOpen((v) => !v)}
            menuOpen={menuOpen}
            onCartToggle={() => setCartOpen((v) => !v)}
            onSearchOpen={() => setSearchOpen(true)}
          />
          <SlideDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

          <main className="flex-1 pb-14 md:pb-0">{children}</main>

          <Footer />

          <BottomNavbar onSearchOpen={() => setSearchOpen(true)} onCartToggle={() => setCartOpen((v) => !v)} />
          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
          <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
          <LocationPrompt />
        </WishlistProvider>
      </CartProvider>
    </LocationProvider>
  )
}
