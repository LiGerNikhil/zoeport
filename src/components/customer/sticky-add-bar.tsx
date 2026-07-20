"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Heart, Plus, Minus } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useWishlist } from "@/lib/wishlist-context"
import { cn, formatCurrency } from "@/lib/utils"
import { springStiff, popButton } from "@/lib/motion"

interface StickyAddBarProps {
  productId: string
  name: string
  price: number
  image?: string
}

export function StickyAddBar({
  productId,
  name,
  price,
  image,
}: StickyAddBarProps) {
  const { items, addItem, updateQuantity, removeItem } = useCart()
  const { isWishlisted, toggle } = useWishlist()
  const cartItem = items.find((i) => i.id === productId)
  const quantity = cartItem?.quantity ?? 0
  const wishlisted = isWishlisted(productId)

  function handleAdd() {
    addItem({ id: productId, name, price, quantity: 1, image })
  }

  function handleIncrement() {
    updateQuantity(productId, quantity + 1)
  }

  function handleDecrement() {
    if (quantity <= 1) {
      removeItem(productId)
    } else {
      updateQuantity(productId, quantity - 1)
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur-lg md:bottom-0 bottom-14 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => toggle(productId)}
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full transition-all active:scale-90",
            wishlisted
              ? "bg-destructive/10 text-destructive"
              : "bg-surface-secondary text-muted-foreground hover:text-destructive",
          )}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={cn("size-5 transition-all", wishlisted && "fill-current")} />
        </button>

        <div className="flex-1 min-w-0">
          <p className="text-lg font-bold">{formatCurrency(price)}</p>
        </div>

        <div className="w-44 shrink-0">
          <AnimatePresence mode="wait">
            {quantity === 0 ? (
              <motion.button
                key="add"
                type="button"
                variants={popButton}
                initial="initial"
                animate="animate"
                exit="exit"
                whileTap="tap"
                transition={springStiff}
                onClick={handleAdd}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm"
              >
                ADD TO CART
              </motion.button>
            ) : (
              <motion.div
                key="stepper"
                variants={popButton}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={springStiff}
                className="flex h-12 items-center rounded-xl border-2 border-primary bg-primary/5"
              >
                <button
                  type="button"
                  onClick={handleDecrement}
                  className="flex size-12 shrink-0 items-center justify-center text-primary active:scale-90 transition-transform"
                  aria-label="Decrease"
                >
                  <Minus className="size-5" />
                </button>
                <span className="flex-1 text-center text-base font-bold text-primary tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  className="flex size-12 shrink-0 items-center justify-center text-primary active:scale-90 transition-transform"
                  aria-label="Increase"
                >
                  <Plus className="size-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
