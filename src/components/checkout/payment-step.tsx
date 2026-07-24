"use client"

import {
  CreditCard,
  Banknote,
  Landmark,
  ChevronRight,
  Smartphone,
  Wallet,
  CircleDollarSign,
} from "lucide-react"
import { cn } from "@/lib/utils"

const METHODS = [
  { id: "upi", label: "UPI", sub: "Google Pay, PhonePe, Paytm, BHIM & more", icon: Smartphone },
  { id: "gpay", label: "Google Pay (GPay)", sub: "Pay via Google Pay UPI", icon: CircleDollarSign },
  { id: "phonepe", label: "PhonePe", sub: "Pay via PhonePe UPI", icon: Smartphone },
  { id: "paytm", label: "Paytm", sub: "Pay via Paytm Wallet or UPI", icon: Wallet },
  { id: "card", label: "Credit / Debit Card", sub: "Visa, Mastercard, Rupay & more", icon: CreditCard },
  { id: "netbanking", label: "Net Banking", sub: "All major banks supported", icon: Landmark },
  { id: "cod", label: "Cash on Delivery", sub: "Pay when your order arrives", icon: Banknote },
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

      <div className="space-y-2">
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelect(m.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border p-4 min-h-[56px] transition-all active:scale-[0.99]",
              selected === m.id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50",
            )}
          >
            <m.icon
              className={cn(
                "size-5 shrink-0",
                selected === m.id ? "text-primary" : "text-muted-foreground",
              )}
            />
            <div className="flex-1 text-left">
              <p className="text-sm font-medium">{m.label}</p>
              <p className="text-[11px] text-muted-foreground">{m.sub}</p>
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
