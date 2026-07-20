"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useCart } from "@/lib/cart-context"
import { BaggageClaim } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import { ProgressHeader } from "./progress-header"
import { CartReviewStep } from "./cart-review-step"
import { AddressStep } from "./address-step"
import { DeliveryStep } from "./delivery-step"
import { PaymentStep } from "./payment-step"
import { ConfirmStep } from "./confirm-step"
import type { IAddress } from "@/lib/db/models/user"

interface DeliverySlot {
  date: string
  time: string
}

const STEP_TITLES = ["Your cart", "Delivery address", "Delivery slot", "Payment", "Confirm"]

interface CheckoutFlowProps {
  initialAddresses: IAddress[]
}

export function CheckoutFlow({ initialAddresses }: CheckoutFlowProps) {
  const router = useRouter()
  const { items, clearCart } = useCart()

  const [step, setStep] = useState(1)
  const [addresses, setAddresses] = useState<IAddress[]>(initialAddresses)
  const [selectedAddress, setSelectedAddress] = useState<IAddress | null>(
    initialAddresses.find((a) => a.isDefault) ?? initialAddresses[0] ?? null,
  )
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null)
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState("")

  const goBack = useCallback(() => {
    if (step > 1) setStep((s) => s - 1)
    else router.back()
  }, [step, router])

  async function placeOrder() {
    setPlacing(true)
    setError("")

    const addr = selectedAddress ?? addresses.find((a) => a.isDefault) ?? addresses[0]
    if (!addr) {
      setError("Please add a delivery address")
      setPlacing(false)
      return
    }

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            image: i.image,
          })),
          shippingAddress: addr,
          deliverySlot,
          paymentMethod,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 409 && data.failedItems) {
          const details = data.failedItems
            .map((f: { name: string; available: number }) => `• ${f.name}: only ${f.available} available`)
            .join("\n")
          setError(`Stock issue:\n${details}`)
        } else {
          setError(data.error ?? "Something went wrong")
        }
        setPlacing(false)
        return
      }

      clearCart()
      router.push(`/orders/${data.orderId}/track`)
    } catch {
      setError("Network error. Please try again.")
      setPlacing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20">
        <EmptyState
          icon={BaggageClaim}
          title="Your cart is empty"
          description="Add some items before checking out"
          action={{ label: "Go shopping", onClick: () => router.push("/") }}
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <ProgressHeader
        step={step}
        totalSteps={5}
        title={STEP_TITLES[step - 1]}
        onBack={goBack}
      />

      {step === 1 && (
        <CartReviewStep onNext={() => setStep(2)} />
      )}

      {step === 2 && (
        <AddressStep
          addresses={addresses}
          selected={selectedAddress}
          onSelect={setSelectedAddress}
          onAdd={(addr) => {
            setAddresses((prev) => [...prev, addr])
            setSelectedAddress(addr)
          }}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <DeliveryStep
          selected={deliverySlot}
          onSelect={setDeliverySlot}
          onNext={() => setStep(4)}
        />
      )}

      {step === 4 && (
        <PaymentStep
          selected={paymentMethod}
          onSelect={setPaymentMethod}
          onNext={() => setStep(5)}
        />
      )}

      {step === 5 && (
        <ConfirmStep
          shippingAddress={selectedAddress ?? addresses.find((a) => a.isDefault) ?? addresses[0] ?? null}
          deliverySlot={deliverySlot}
          paymentMethod={paymentMethod}
          onPlaceOrder={placeOrder}
          placing={placing}
          error={error}
        />
      )}
    </div>
  )
}
