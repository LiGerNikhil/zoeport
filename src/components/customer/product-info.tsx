"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, Star } from "lucide-react"
import { StockBadge } from "./stock-badge"
import { formatCurrency } from "@/lib/utils"

interface ProductInfoProps {
  name: string
  price: number
  comparePrice?: number | null
  description?: string | null
  stock: number
  unit?: string | null
}

const UNITS = ["piece", "kg", "g", "lb", "pack", "box"]

export function ProductInfo({
  name,
  price,
  comparePrice,
  description,
  stock,
  unit,
}: ProductInfoProps) {
  const [descOpen, setDescOpen] = useState(false)
  const [selectedUnit, setSelectedUnit] = useState(unit ?? "piece")

  const hasDiscount = comparePrice != null && comparePrice > price
  const discountPercent = hasDiscount
    ? Math.round(((comparePrice! - price) / comparePrice!) * 100)
    : 0

  const longDesc = (description ?? "").length > 120

  return (
    <div className="space-y-4">
      {/* Name + rating */}
      <div>
        <h1 className="text-xl font-bold leading-tight">{name}</h1>
        <div className="mt-1 flex items-center gap-1.5">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className="size-3.5 fill-warning text-warning"
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">(0 reviews)</span>
        </div>
      </div>

      {/* Price block */}
      <div className="flex items-baseline gap-2.5">
        <span className="text-2xl font-bold text-foreground">
          {formatCurrency(price)}
        </span>
        {hasDiscount && (
          <>
            <span className="text-sm text-muted-foreground line-through">
          {formatCurrency(comparePrice!)}
            </span>
            <span className="rounded-md bg-destructive/10 px-1.5 py-0.5 text-xs font-bold text-destructive">
              -{discountPercent}%
            </span>
          </>
        )}
      </div>

      {/* Stock badge */}
      <StockBadge stock={stock} />

      {/* Unit selector */}
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          Select unit
        </p>
        <div className="flex flex-wrap gap-2">
          {UNITS.map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setSelectedUnit(u)}
              className={`rounded-lg border px-4 py-2.5 text-xs font-medium capitalize transition-all active:scale-95 ${
                selectedUnit === u
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-foreground hover:bg-accent"
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      {description && (
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">
            Description
          </p>
          <div className="relative">
            <p
              className={`text-sm leading-relaxed text-muted-foreground ${
                !descOpen && longDesc ? "line-clamp-3" : ""
              }`}
            >
              {description}
            </p>
            {longDesc && (
              <button
                type="button"
                onClick={() => setDescOpen(!descOpen)}
                className="mt-1 flex min-h-[44px] items-center gap-0.5 text-xs font-medium text-primary"
              >
                {descOpen ? (
                  <>
                    Show less <ChevronUp className="size-3.5" />
                  </>
                ) : (
                  <>
                    Read more <ChevronDown className="size-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
