"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Plus, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCart } from "@/lib/cart-context"
import { springStiff, popButton } from "@/lib/motion"

interface AddToCartButtonProps {
  productId: string
  name: string
  price: number
  image?: string
  className?: string
}

export function AddToCartButton({
  productId,
  name,
  price,
  image,
  className,
}: AddToCartButtonProps) {
  const { items, addItem, updateQuantity, removeItem } = useCart()
  const cartItem = items.find((i) => i.id === productId)
  const quantity = cartItem?.quantity ?? 0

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
    <div className={cn("h-11 min-w-[44px]", className)}>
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
            className="flex h-full w-full items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            ADD
          </motion.button>
        ) : (
          <motion.div
            key="stepper"
            variants={popButton}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={springStiff}
            className="flex h-full items-center overflow-hidden rounded-lg border border-primary bg-primary/5"
          >
            <button
              type="button"
              onClick={handleDecrement}
              className="flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center text-primary active:scale-90 transition-transform"
              aria-label="Decrease quantity"
            >
              <Minus className="size-4" />
            </button>
            <span className="flex-1 text-center text-xs font-bold text-primary tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              className="flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center text-primary active:scale-90 transition-transform"
              aria-label="Increase quantity"
            >
              <Plus className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
