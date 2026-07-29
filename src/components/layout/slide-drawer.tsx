"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import {
  X,
  Home,
  Grid3X3,
  ShoppingBag,
  User,
  LogIn,
  HelpCircle,
  LogOut,
  Store,
  Heart,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { springSlideIn, fadeFast, fadeIn } from "@/lib/motion";

interface LinkItem {
  label: string;
  href: string;
  icon: typeof Home;
}

interface SlideDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SlideDrawer({ open, onClose }: SlideDrawerProps) {
  const { data: session } = useSession();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const user = session?.user;
  const role = user?.role;

  const navLinks: LinkItem[] = !user
    ? [
        { label: "Home", href: "/", icon: Home },
        { label: "Categories", href: "/categories", icon: Grid3X3 },
        { label: "Help", href: "/help", icon: HelpCircle },
        { label: "Become a Retailer", href: "/become-a-retailer", icon: Store },
      ]
    : role === "admin"
      ? [
          { label: "Home", href: "/", icon: Home },
          { label: "Categories", href: "/categories", icon: Grid3X3 },
          { label: "Account", href: "/account", icon: User },
          { label: "Orders", href: "/orders", icon: ShoppingBag },
          { label: "Help", href: "/help", icon: HelpCircle },
          { label: "Admin Dashboard", href: "/admin", icon: ShieldCheck },
        ]
      : role === "retailer"
        ? [
            { label: "Home", href: "/", icon: Home },
            { label: "Categories", href: "/categories", icon: Grid3X3 },
            { label: "Account", href: "/account", icon: User },
            { label: "Orders", href: "/orders", icon: ShoppingBag },
            { label: "Help", href: "/help", icon: HelpCircle },
            {
              label: "Retailer Dashboard",
              href: "/retailer/dashboard",
              icon: LayoutDashboard,
            },
          ]
        : [
            { label: "Home", href: "/", icon: Home },
            { label: "Categories", href: "/categories", icon: Grid3X3 },
            { label: "Account", href: "/account", icon: User },
            { label: "Orders", href: "/orders", icon: ShoppingBag },
            { label: "Wishlist", href: "/wishlist", icon: Heart },
            { label: "Help", href: "/help", icon: HelpCircle },
            {
              label: "Become a Retailer",
              href: "/become-a-retailer",
              icon: Store,
            },
          ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="sd-backdrop"
            variants={fadeIn}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={fadeFast}
            className="fixed inset-0 z-50 bg-black/40"
            onClick={onClose}
          />

          <motion.nav
            key="sd-drawer"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={springSlideIn}
            className="fixed left-0 top-0 z-50 flex h-full w-72 flex-col bg-background shadow-xl safe-padding-y"
          >
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
              <Link
                href={user ? "/account" : "/login"}
                className="flex items-center gap-3"
                onClick={onClose}
              >
                <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {user?.name?.charAt(0) ?? "U"}
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {user?.name ?? "Guest"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user?.email ?? "Sign in to your account"}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="h-px bg-border mx-4" />

            <div className="flex-1 overflow-y-auto px-3 py-4">
              <div className="space-y-0.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium text-foreground hover:bg-accent active:scale-[0.98] transition-all"
                    onClick={onClose}
                  >
                    <link.icon className="size-5 text-muted-foreground" />
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-border px-3 py-4">
              {user ? (
                <div className="space-y-3">
                  <Link
                    href="/become-a-retailer"
                    onClick={onClose}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
                  >
                    <Store className="size-4" />
                    Become a Retailer
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut({ redirect: false });
                      window.location.href = "/";
                    }}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/20 py-3 text-sm font-medium text-destructive",
                      "active:scale-[0.97] transition-transform",
                    )}
                  >
                    <LogOut className="size-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      window.location.href =
                        "/login?callbackUrl=" +
                        encodeURIComponent(window.location.pathname);
                    }}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground",
                      "active:scale-[0.97] transition-transform",
                    )}
                  >
                    <LogIn className="size-4" />
                    Sign In
                  </button>
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-medium text-foreground active:scale-[0.97] transition-transform"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
