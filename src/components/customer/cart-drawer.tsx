"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  LogIn,
  BaggageClaim,
} from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { EmptyState } from "@/components/ui/empty-state"
import { springSlideUp, fadeFast, fadeIn, slideUpIn, slideRightIn } from "@/lib/motion"
import { formatCurrency } from "@/lib/utils"
import { ProductImage } from "@/components/ui/product-image"

interface CartDrawerProps {
  open: boolean
  onClose: () => void
}

function CartLineItem({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: {
  item: {
    id: string
    name: string
    price: number
    comparePrice?: number | null
    quantity: number
    image?: string
    unit?: string | null
  }
  onIncrement: () => void
  onDecrement: () => void
  onRemove: () => void
}) {
  return (
    <div className="flex gap-3 py-3">
      {/* Thumb */}
      <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-surface">
        <ProductImage src={item.image} alt={item.name} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
        {item.unit && (
          <p className="text-xs text-muted-foreground">{item.unit}</p>
        )}
        <p className="mt-0.5 text-sm font-bold">
          {formatCurrency(item.price * item.quantity)}
        </p>
      </div>

      {/* Stepper + remove */}
      <div className="flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={onRemove}
          className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          aria-label="Remove item"
        >
          <Trash2 className="size-4" />
        </button>

        <div className="flex min-h-[44px] items-center rounded-lg border border-border">
          <button
            type="button"
            onClick={onDecrement}
            className="flex min-w-[44px] min-h-[44px] items-center justify-center text-muted-foreground active:scale-90 transition-transform"
            aria-label="Decrease"
          >
            <Minus className="size-4" />
          </button>
          <span className="min-w-[2ch] text-center text-xs font-bold tabular-nums">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={onIncrement}
            className="flex min-w-[44px] min-h-[44px] items-center justify-center text-muted-foreground active:scale-90 transition-transform"
            aria-label="Increase"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const isLoggedIn = !!session?.user

  const {
    items,
    itemCount,
    subtotal,
    delivery,
    handling,
    discount,
    grandTotal,
    updateQuantity,
    removeItem,
  } = useCart()

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden"
    else document.body.style.overflow = ""
    return () => { document.body.style.overflow = "" }
  }, [open])

  const panelContent = (
    <>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3 md:px-5">
        <div className="flex items-center gap-2">
          <ShoppingBag className="size-5 text-primary" />
          <h2 className="text-base font-bold">
            Cart {itemCount > 0 && `(${itemCount})`}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
          aria-label="Close cart"
        >
          <X className="size-5" />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="flex-1">
          <EmptyState
            icon={BaggageClaim}
            title="Your cart is empty"
            description="Add items to get started"
            compact
          />
        </div>
      ) : (
        <>
          {/* Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-border px-4 md:px-5">
            {items.map((item) => (
              <CartLineItem
                key={item.id}
                item={item}
                onIncrement={() =>
                  updateQuantity(item.id, item.quantity + 1)
                }
                onDecrement={() => {
                  if (item.quantity <= 1) removeItem(item.id)
                  else updateQuantity(item.id, item.quantity - 1)
                }}
                onRemove={() => removeItem(item.id)}
              />
            ))}
          </div>

          {/* Bill summary */}
          <div className="border-t border-border px-4 md:px-5 py-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Item total</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span className="font-medium">
                {delivery === 0 ? (
                  <span className="text-success">FREE</span>
                ) : (
                  formatCurrency(delivery)
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Handling</span>
              <span className="font-medium">{formatCurrency(handling)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span className="font-medium">
                  {formatCurrency(discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
              <span>Grand total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          {/* Sticky footer */}
          <div className="border-t border-border px-4 md:px-5 py-3">
            {isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  router.push("/checkout")
                }}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    window.location.href = "/login?callbackUrl=/checkout"
                  }}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform"
                >
                  <LogIn className="size-4" />
                  Sign in to checkout
                </button>
                <p className="text-center text-xs text-muted-foreground">
                  Your cart items will be saved
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </>
  )

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            variants={fadeIn}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={fadeFast}
            className="fixed inset-0 z-50 bg-black/40"
            onClick={onClose}
          />

          {/* Mobile: bottom sheet */}
          <motion.div
            variants={slideUpIn}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={springSlideUp}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-2xl bg-background shadow-xl safe-padding-y md:hidden"
          >
            <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-muted" />
            {panelContent}
          </motion.div>

          {/* Desktop: right-side panel */}
          <motion.div
            variants={slideRightIn}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={springSlideUp}
            className="fixed right-0 top-0 bottom-0 z-50 flex w-[420px] max-w-full flex-col bg-background shadow-xl hidden md:flex"
          >
            {panelContent}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
