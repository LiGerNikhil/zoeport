"use client"

import { AddToCartButton } from "./add-to-cart-button"
import { formatCurrency } from "@/lib/utils"

interface SearchResultItemProps {
  _id: string
  name: string
  price: number
  comparePrice?: number | null
  images: string[]
  stock: number
  query: string
}

function highlightText(text: string, query: string) {
  if (!query) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const parts = text.split(new RegExp(`(${escaped})`, "gi"))
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="bg-primary/15 text-foreground rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

export function SearchResultItem({
  _id,
  name,
  price,
  comparePrice,
  query,
}: SearchResultItemProps) {
  const hasDiscount = comparePrice && comparePrice > price

  return (
    <div className="flex items-center gap-3 py-2.5">
      {/* Thumbnail */}
      <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-lg font-bold text-primary/20">
        {name.charAt(0)}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-sm font-medium text-foreground">
          {highlightText(name, query)}
        </p>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-foreground">
            {formatCurrency(price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              {formatCurrency(comparePrice!)}
            </span>
          )}
        </div>
      </div>

      {/* ADD */}
      <AddToCartButton
        productId={_id}
        name={name}
        price={price}
        className="w-16 shrink-0"
      />
    </div>
  )
}
