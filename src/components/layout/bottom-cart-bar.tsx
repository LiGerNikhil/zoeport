"use client"

import { useCart } from "@/lib/cart-context"
import { ShoppingBag } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { springSlideUp } from "@/lib/motion"

interface BottomCartBarProps {
  onViewCart: () => void
}

export function BottomCartBar({ onViewCart }: BottomCartBarProps) {
  const { itemCount, subtotal } = useCart()
  const hasItems = itemCount > 0

  return (
    <AnimatePresence>
      {hasItems && (
        <>
          {/* Spacer in document flow — prevents content from hiding behind the fixed bar */}
          <div key="spacer" className="h-20 md:hidden" />

          <motion.div
            key="bar"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={springSlideUp}
            className="fixed bottom-0 inset-x-0 z-30 md:hidden"
          >
            <div
              className="mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-border bg-background/95 px-4 py-3 shadow-lg backdrop-blur-lg"
              style={{
                paddingBottom:
                  "calc(0.75rem + env(safe-area-inset-bottom, 0px))",
              }}
            >
              {/* Icon + count */}
              <div className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <ShoppingBag className="size-5 text-primary" />
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {itemCount}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">
                  {itemCount} item{itemCount !== 1 ? "s" : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(subtotal)} subtotal
                </p>
              </div>

              {/* CTA — opens drawer */}
              <button
                type="button"
                onClick={onViewCart}
                className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground active:scale-95 transition-transform shadow-sm"
              >
                View Cart
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
