"use client"

import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { Package, Truck, CheckCircle2, Clock } from "lucide-react"
import { Container } from "@/components/layout/container"
import { springGentle } from "@/lib/motion"
import { formatCurrency } from "@/lib/utils"
import { ProductImage } from "@/components/ui/product-image"

interface OrderData {
  _id: string
  orderNumber: string
  orderStatus: string
  items: { name: string; price: number; quantity: number; image?: string | null }[]
  deliverySlot: { date: string; time: string } | null
  total: number
  createdAt: string
}

const STEPS = [
  { key: "confirmed", label: "Placed", icon: Clock },
  { key: "processing", label: "Packing", icon: Package },
  { key: "shipped", label: "Dispatched", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
]

function getStepIndex(status: string): number {
  const idx = STEPS.findIndex((s) => s.key === status)
  return idx >= 0 ? idx : 0
}

function formatEta(deliverySlot: { date: string; time: string } | null) {
  if (!deliverySlot) return "Estimated within 3-5 business days"
  const d = new Date(deliverySlot.date)
  const dateStr = d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })
  return `${dateStr} · ${deliverySlot.time}`
}

interface OrderTrackProps {
  initialData: OrderData
}

export function OrderTrack({ initialData }: OrderTrackProps) {
  const [data, setData] = useState<OrderData>(initialData)

  const stepIndex = getStepIndex(data.orderStatus)

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${data._id}`)
      if (res.ok) {
        const next = await res.json()
        setData(next)
      }
    } catch {
      /* silent */
    }
  }, [data._id])

  useEffect(() => {
    const id = setInterval(poll, 10_000)
    return () => clearInterval(id)
  }, [poll])

  const progressPercent =
    stepIndex >= STEPS.length - 1
      ? 100
      : ((stepIndex + 1) / (STEPS.length - 1)) * 100

  return (
    <Container className="py-8 space-y-8">
      {/* Step circles + progress bar */}
      <div className="relative">
        {/* Background track */}
        <div className="absolute top-4 left-[10%] right-[10%] h-0.5 bg-muted" />

        {/* Animated fill */}
        <motion.div
          className="absolute top-4 left-[10%] h-0.5 bg-primary origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progressPercent / 100 }}
          transition={springGentle}
          style={{ width: "80%" }}
        />

        {/* Step indicators */}
        <div className="relative flex justify-between">
          {STEPS.map((step, i) => {
            const done = i <= stepIndex
            const Icon = step.icon
            return (
              <div key={step.key} className="flex flex-col items-center gap-1.5">
                <motion.div
                  animate={{
                    scale: i === stepIndex ? [1, 1.15, 1] : 1,
                    backgroundColor: done
                      ? "var(--color-primary)"
                      : "var(--color-muted)",
                  }}
                  transition={
                    i === stepIndex
                      ? { duration: 0.5, ease: "easeOut" }
                      : { duration: 0.3 }
                  }
                  className="flex size-8 items-center justify-center rounded-full z-10"
                >
                  <Icon
                    className={`size-4 ${
                      done ? "text-primary-foreground" : "text-muted-foreground"
                    }`}
                  />
                </motion.div>
                <span
                  className={`text-[10px] font-medium whitespace-nowrap ${
                    done ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Status heading */}
      <div className="text-center">
        <h1 className="text-lg font-bold">
          {stepIndex >= STEPS.length - 1
            ? "Delivered!"
            : STEPS[Math.max(stepIndex, 0)]?.label ?? "Processing"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Order #{data.orderNumber}
        </p>
      </div>

      {/* Estimated delivery */}
      <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
        <p className="text-xs font-medium text-muted-foreground">
          Estimated delivery
        </p>
        <p className="mt-1 text-sm font-semibold">
          {formatEta(data.deliverySlot)}
        </p>
      </div>

      {/* Items summary */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold">Items</h2>
        <div className="rounded-xl border border-border divide-y divide-border bg-surface shadow-sm">
          {data.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-surface">
                <ProductImage src={item.image} alt={item.name} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  Qty: {item.quantity}
                </p>
              </div>
              <p className="text-sm font-medium">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-sm font-bold">
          <span>Total paid</span>
          <span>{formatCurrency(data.total!)}</span>
        </div>
      </div>
    </Container>
  )
}
