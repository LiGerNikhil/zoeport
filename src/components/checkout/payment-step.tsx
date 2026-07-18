"use client"

import { CreditCard, Banknote, Landmark, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

const METHODS = [
  { id: "card", label: "Credit / Debit Card", icon: CreditCard },
  { id: "cod", label: "Cash on Delivery", icon: Banknote },
  { id: "bank", label: "Bank Transfer", icon: Landmark },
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
            <span className="flex-1 text-left text-sm font-medium">{m.label}</span>
            <div
              className={cn(
                "size-5 rounded-full border-2 flex items-center justify-center",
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
