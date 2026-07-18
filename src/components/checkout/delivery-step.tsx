"use client"

import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { ChevronRight } from "lucide-react"

const SLOTS = [
  "8:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
  "18:00 - 20:00",
]

interface DeliverySlot {
  date: string
  time: string
}

interface DeliveryStepProps {
  selected: DeliverySlot | null
  onSelect: (slot: DeliverySlot) => void
  onNext: () => void
}

export function DeliveryStep({ selected, onSelect, onNext }: DeliveryStepProps) {
  const dates = useMemo(() => {
    const days: { label: string; value: string }[] = []
    const now = new Date()
    for (let i = 0; i < 5; i++) {
      const d = new Date(now)
      d.setDate(d.getDate() + i)
      const label =
        i === 0
          ? "Today"
          : i === 1
            ? "Tomorrow"
            : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
      days.push({ label, value: d.toISOString().slice(0, 10) })
    }
    return days
  }, [])

  const [activeDate, setActiveDate] = useState(dates[0]?.value ?? "")

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-4">
      <h2 className="mb-4 text-sm font-semibold">When should we deliver?</h2>

      {/* Date pills */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-4">
        {dates.map((d) => (
          <button
            key={d.value}
            type="button"
            onClick={() => setActiveDate(d.value)}
            className={cn(
              "shrink-0 rounded-xl border px-4 py-3 text-sm font-medium transition-all active:scale-95",
              activeDate === d.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border hover:border-primary/50",
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Time slots */}
      <div className="grid grid-cols-2 gap-2">
        {SLOTS.map((time) => {
          const isSelected = selected?.date === activeDate && selected?.time === time
          return (
            <button
              key={time}
              type="button"
              onClick={() => onSelect({ date: activeDate, time })}
            className={cn(
              "rounded-xl border px-3 py-3 text-sm font-medium transition-all active:scale-95 min-h-[44px]",
              isSelected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground hover:border-primary/50",
            )}
            >
              {time}
            </button>
          )
        })}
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
