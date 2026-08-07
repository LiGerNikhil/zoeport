"use client"

import Link from "next/link"
import { Store } from "lucide-react"
import { AddToCartButton } from "./add-to-cart-button"
import { WishlistButton } from "./wishlist-button"
import { formatCurrency } from "@/lib/utils"
import { ProductImage } from "@/components/ui/product-image"

interface ProductData {
  _id: string
  name: string
  slug?: string
  price: number
  comparePrice?: number | null
  images: string[]
  stock: number
  brand?: string
  rating?: number
  reviewCount?: number
}

interface ProductCardProps {
  product: ProductData
  className?: string
  href?: string
  retailerLabel?: string
}

export function ProductCard({ product, className, href, retailerLabel }: ProductCardProps) {
  const hasDiscount = product.comparePrice && product.comparePrice > product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)
    : 0

  return (
    <Link
      href={href ?? `/products/${product.slug ?? product._id}`}
      className={`group flex h-full flex-col rounded-xl border border-border bg-card p-2 transition-shadow hover:shadow-sm ${className ?? ""}`}
    >
      <div className="relative mb-2 aspect-square w-full overflow-hidden rounded-lg bg-surface">
        <ProductImage src={product.images?.[0]} alt={product.name} />

        <WishlistButton
          productId={product._id}
          size="sm"
          className="absolute right-1.5 top-1.5"
        />

        {hasDiscount && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground">
            -{discountPercent}%
          </span>
        )}
      </div>

      {product.brand && (
        <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          {product.brand}
        </p>
      )}

      {retailerLabel && (
        <p className="mt-1 flex items-center gap-1 truncate text-[10px] font-semibold text-primary">
          <Store className="size-3 shrink-0" />
          {retailerLabel}
        </p>
      )}

      <h3 className="line-clamp-2 min-h-[2.5em] text-xs font-medium leading-snug text-foreground md:text-sm">
        {product.name}
      </h3>

      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-sm font-bold text-foreground md:text-base">
          {formatCurrency(product.price)}
        </span>
        {hasDiscount && (
          <span className="text-xs text-muted-foreground line-through">
            {formatCurrency(product.comparePrice!)}
          </span>
        )}
      </div>

      {product.rating != null && (
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <span className="text-amber-500" aria-hidden>★</span>
          <span className="font-medium text-primary-700">{product.rating}</span>
          {product.reviewCount != null && (
            <span>({product.reviewCount})</span>
          )}
        </p>
      )}

      {product.stock <= 5 && product.stock > 0 && (
        <p className="mt-0.5 text-[10px] text-destructive">
          Only {product.stock} left
        </p>
      )}

      <div onClick={(e) => e.preventDefault()} className="mt-auto pt-2">
        <AddToCartButton
          productId={product._id}
          name={product.name}
          price={product.price}
          image={product.images?.[0]}
        />
      </div>
    </Link>
  )
}
