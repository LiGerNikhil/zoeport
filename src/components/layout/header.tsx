"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  Search,
  MapPin,
  Menu,
  X,
  Heart,
  ShoppingBag,
  ChevronDown,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { Container } from "@/components/layout/container";
import { useCart } from "@/lib/cart-context";
import { useLocation } from "@/lib/location-context";

interface HeaderProps {
  onMenuToggle: () => void;
  menuOpen: boolean;
  onCartToggle: () => void;
  onSearchOpen: () => void;
}

const COLLAPSE_THRESHOLD = 60;

export function Header({
  onMenuToggle,
  menuOpen,
  onCartToggle,
  onSearchOpen,
}: HeaderProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { data: session } = useSession();
  const { scrollY } = useScroll();
  const { itemCount, subtotal } = useCart();
  const { location, requestLocation } = useLocation();

  useMotionValueEvent(scrollY, "change", (y) => {
    setCollapsed(y > COLLAPSE_THRESHOLD);
  });

  return (
    <>
      <motion.header
        className={cn(
          "sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-lg transition-[padding] duration-300",
          collapsed ? "py-2" : "py-3",
        )}
      >
        <Container>
          {/* Top row */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onMenuToggle}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="hidden md:flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full hover:bg-accent active:scale-95 transition-transform"
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>

            <Link href="/" className="shrink-0">
              <img
                src="/images/logo.png"
                alt="Zoeport"
                className="h-8 w-auto md:h-9"
              />
            </Link>

            <button
              type="button"
              onClick={requestLocation}
              className={cn(
                "flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm font-medium transition-all duration-300 active:scale-95 overflow-hidden",
                collapsed
                  ? "opacity-0 pointer-events-none scale-95 w-0 px-0 border-transparent"
                  : "opacity-100",
              )}
            >
              <MapPin className="size-4 shrink-0 text-primary" />
              {location ? (
                <span className="flex items-center gap-1 min-w-0">
                  <span className="truncate">{location.city}</span>
                  <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                </span>
              ) : (
                <span className="truncate">Set location</span>
              )}
            </button>

            <div className="flex-1" />

            <Link
              href="/wishlist"
              className="hidden md:flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full hover:bg-accent active:scale-95 transition-transform text-muted-foreground"
              aria-label="Wishlist"
            >
              <Heart className="size-5" />
            </Link>

            {/* Mobile cart icon — visible only on mobile */}
            <button
              type="button"
              onClick={onCartToggle}
              className="flex md:hidden min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full hover:bg-accent active:scale-95 transition-transform text-muted-foreground relative"
              aria-label="Cart"
            >
              <ShoppingBag className="size-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground leading-none">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Desktop cart icon — md+ only */}
            <button
              type="button"
              onClick={onCartToggle}
              className="hidden md:flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full hover:bg-accent active:scale-95 transition-transform text-muted-foreground relative"
              aria-label="Cart"
            >
              <ShoppingBag className="size-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground leading-none">
                  {itemCount}
                </span>
              )}
            </button>

            {itemCount > 0 && (
              <span className="hidden md:block text-xs font-medium text-muted-foreground whitespace-nowrap">
                {itemCount} item{itemCount !== 1 ? "s" : ""} |{" "}
                {formatCurrency(subtotal)}
              </span>
            )}

            <button
              type="button"
              onClick={onMenuToggle}
              className="flex md:hidden min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold active:scale-95 transition-transform"
              aria-label="Open profile menu"
            >
              {session?.user?.name?.charAt(0) ?? "U"}
            </button>

            <Link
              href="/account"
              className="hidden md:flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold active:scale-95 transition-transform"
              aria-label="Account"
            >
              {session?.user?.name?.charAt(0) ?? "U"}
            </Link>
          </div>

          {/* Search bar — tappable to open overlay */}
          <motion.div
            className="relative mt-2"
            animate={{ marginTop: collapsed ? 4 : 8 }}
          >
            <button
              type="button"
              onClick={onSearchOpen}
              className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-muted-foreground text-left transition-colors hover:border-primary/50"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              Search products…
            </button>
          </motion.div>
        </Container>
      </motion.header>
    </>
  );
}
