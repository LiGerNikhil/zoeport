"use client"

import { AddToCartButton } from "./add-to-cart-button"
import { formatCurrency } from "@/lib/utils"
import { ProductImage } from "@/components/ui/product-image"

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
  images,
  query,
}: SearchResultItemProps) {
  const hasDiscount = comparePrice && comparePrice > price

  return (
    <div className="flex items-center gap-3 py-2.5">
      {/* Thumbnail */}
      <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-surface">
        <ProductImage src={images?.[0]} alt={name} />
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
        image={images?.[0]}
        className="w-16 shrink-0"
      />
    </div>
  )
}
