"use client"

import { ChevronLeft } from "lucide-react"

interface ProgressHeaderProps {
  step: number
  totalSteps: number
  title: string
  onBack: () => void
}

export function ProgressHeader({
  step,
  totalSteps,
  title,
  onBack,
}: ProgressHeaderProps) {
  return (
    <div className="sticky top-0 z-10 bg-background">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
          aria-label="Go back"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-base font-bold">{title}</h1>
          <p className="text-xs text-muted-foreground">
            Step {step} of {totalSteps}
          </p>
        </div>
      </div>

      {/* Dots */}
      <div className="flex items-center justify-center gap-2 px-4 pb-3">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const idx = i + 1
          return (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx < step
                  ? "w-6 bg-primary"
                  : idx === step
                    ? "w-6 bg-primary"
                    : "w-6 bg-muted"
              }`}
            />
          )
        })}
      </div>
    </div>
  )
}
