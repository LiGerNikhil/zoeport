"use client"

import { Plus, Minus, Trash2, ChevronRight, ShoppingBag } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { cn, formatCurrency } from "@/lib/utils"

interface CartReviewStepProps {
  onNext: () => void
}

export function CartReviewStep({ onNext }: CartReviewStepProps) {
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

  return (
    <div className="flex-1 overflow-y-auto pb-4">
      {/* Items */}
      <div className="px-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex gap-3 rounded-xl border border-border p-3 bg-surface"
          >
            {/* Thumb */}
            <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-surface">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 text-lg font-bold text-primary/20">
                  {item.name.charAt(0)}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
              {item.unit && (
                <p className="text-xs text-muted-foreground">{item.unit}</p>
              )}
              <p className="mt-1 text-sm font-bold">{formatCurrency(item.price * item.quantity)}</p>
            </div>

            {/* Stepper + remove */}
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="flex min-w-[36px] min-h-[36px] items-center justify-center rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                aria-label="Remove item"
              >
                <Trash2 className="size-3.5" />
              </button>

              <div className="flex min-h-[36px] items-center rounded-lg border border-border">
                <button
                  type="button"
                  onClick={() => {
                    if (item.quantity <= 1) removeItem(item.id)
                    else updateQuantity(item.id, item.quantity - 1)
                  }}
                  className="flex min-w-[36px] min-h-[36px] items-center justify-center text-muted-foreground active:scale-90 transition-transform"
                  aria-label="Decrease"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="min-w-[2ch] text-center text-xs font-bold tabular-nums">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="flex min-w-[36px] min-h-[36px] items-center justify-center text-muted-foreground active:scale-90 transition-transform"
                  aria-label="Increase"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bill summary */}
      <div className="mx-4 mt-4 rounded-xl border border-border p-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Item total ({itemCount} item{itemCount !== 1 ? "s" : ""})</span>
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
            <span className="font-medium">{formatCurrency(discount)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
          <span>Grand total</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
      </div>

      {/* Continue */}
      <div className="px-4 mt-4">
        <button
          type="button"
          onClick={onNext}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
        >
          Continue to Address
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
