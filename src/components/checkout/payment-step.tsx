"use client"

import { Banknote, ChevronRight, Smartphone } from "lucide-react"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface Method {
  id: string
  label: string
  sub: string
  icon?: string
  iconType?: "svg" | "png"
  fallbackIcon: LucideIcon
}

const METHODS: Method[] = [
  { id: "upi", label: "UPI", sub: "Google Pay, PhonePe, Paytm, BHIM & more", icon: "/images/bhim.svg", iconType: "svg", fallbackIcon: Smartphone },
  { id: "gpay", label: "Google Pay (GPay)", sub: "Pay via Google Pay UPI", icon: "/images/gpay.svg", iconType: "svg", fallbackIcon: Smartphone },
  { id: "phonepe", label: "PhonePe", sub: "Pay via PhonePe UPI", icon: "/images/phonepe.svg", iconType: "svg", fallbackIcon: Smartphone },
  { id: "paytm", label: "Paytm", sub: "Pay via Paytm Wallet or UPI", icon: "/images/paytm.svg", iconType: "svg", fallbackIcon: Smartphone },
  { id: "card", label: "Credit / Debit Card", sub: "Visa, Mastercard, Rupay & more", icon: "/images/credit-card.png", iconType: "png", fallbackIcon: Smartphone },
  { id: "netbanking", label: "Net Banking", sub: "All major banks supported", icon: "/images/banking.png", iconType: "png", fallbackIcon: Smartphone },
  { id: "cod", label: "Cash on Delivery", sub: "Pay when your order arrives", fallbackIcon: Banknote },
]

interface PaymentStepProps {
  selected: string | null
  onSelect: (method: string) => void
  onNext: () => void
}

export function PaymentStep({ selected, onSelect, onNext }: PaymentStepProps) {
  return (
    <div className="flex-1 overflow-y-auto px-4 pb-4">
      <h2 className="mb-4 text-sm font-semibold">Payment method</h2>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelect(m.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border p-4 min-h-[60px] transition-all active:scale-[0.99] text-left",
              selected === m.id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50",
            )}
          >
            {m.icon ? (
              <img
                src={m.icon}
                alt=""
                aria-hidden
                className={cn(
                  "shrink-0",
                  m.iconType === "svg" ? "h-6 w-6" : "h-6 w-6 rounded-md object-contain",
                )}
              />
            ) : (
              <m.fallbackIcon
                className={cn(
                  "size-6 shrink-0",
                  selected === m.id ? "text-primary" : "text-muted-foreground",
                )}
              />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium leading-tight">{m.label}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{m.sub}</p>
            </div>
            <div
              className={cn(
                "size-5 rounded-full border-2 flex items-center justify-center shrink-0",
                selected === m.id ? "border-primary" : "border-muted",
              )}
            >
              {selected === m.id && <div className="size-2.5 rounded-full bg-primary" />}
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <button
          type="button"
          onClick={onNext}
          className="mt-6 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
        >
          Continue
          <ChevronRight className="size-4" />
        </button>
      )}
    </div>
  )
}
