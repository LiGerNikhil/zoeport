"use client"

import { useCart } from "@/lib/cart-context"
import { Loader2 } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { ErrorBanner } from "@/components/ui/error-banner"
import type { IAddress } from "@/lib/db/models/user"
import { ProductImage } from "@/components/ui/product-image"

interface ConfirmStepProps {
  shippingAddress: IAddress
  deliverySlot: { date: string; time: string } | null
  paymentMethod: string | null
  onPlaceOrder: () => void
  placing: boolean
  error: string
}

export function ConfirmStep({
  shippingAddress,
  deliverySlot,
  paymentMethod,
  onPlaceOrder,
  placing,
  error,
}: ConfirmStepProps) {
  const { items, subtotal, delivery, handling, discount, grandTotal } = useCart()

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-4">
      <h2 className="mb-4 text-sm font-semibold">Order summary</h2>

      {/* Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex gap-3">
            <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-surface">
              <ProductImage src={item.image} alt={item.name} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium line-clamp-1">{item.name}</p>
              <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
            </div>
            <p className="text-sm font-medium">{formatCurrency(item.price * item.quantity)}</p>
          </div>
        ))}
      </div>

      <div className="my-4 h-px bg-border" />

      {/* Delivery info */}
      <div className="space-y-2 text-sm">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Delivering to</p>
          <p className="text-sm">
            {shippingAddress.fullName}, {shippingAddress.street}, {shippingAddress.city},{" "}
            {shippingAddress.state} {shippingAddress.zip}
          </p>
        </div>
        {deliverySlot && (
          <div>
            <p className="text-xs font-medium text-muted-foreground">Delivery slot</p>
            <p className="text-sm">
              {new Date(deliverySlot.date).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}{" "}
              · {deliverySlot.time}
            </p>
          </div>
        )}
        {paymentMethod && (
          <div>
            <p className="text-xs font-medium text-muted-foreground">Payment</p>
            <p className="text-sm">
              {paymentMethod === "cod"
                ? "Cash on Delivery"
                : paymentMethod === "upi"
                  ? "UPI"
                  : paymentMethod === "gpay"
                    ? "Google Pay (GPay)"
                    : paymentMethod === "phonepe"
                      ? "PhonePe"
                      : paymentMethod === "paytm"
                        ? "Paytm"
                        : paymentMethod === "card"
                          ? "Credit / Debit Card"
                          : paymentMethod === "netbanking"
                            ? "Net Banking"
                            : paymentMethod}
            </p>
          </div>
        )}
      </div>

      <div className="my-4 h-px bg-border" />

      {/* Bill */}
      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Item total</span>
          <span className="font-medium">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Delivery</span>
          <span className="font-medium">{delivery === 0 ? <span className="text-success">FREE</span> : formatCurrency(delivery)}</span>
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
          <span>Total</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
      </div>

      {error && <ErrorBanner message={error} className="mt-3" />}

      <button
        type="button"
        onClick={onPlaceOrder}
        disabled={placing}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-60 active:scale-[0.97] transition-transform"
      >
        {placing && <Loader2 className="size-4 animate-spin" />}
        {placing ? "Placing Order…" : "Place Order"}
      </button>
    </div>
  )
}
