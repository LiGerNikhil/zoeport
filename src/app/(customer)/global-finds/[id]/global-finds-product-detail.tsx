"use client"

import { useState } from "react"
import { Globe, Truck, RotateCcw, ShieldCheck, Star, ChevronRight, Package } from "lucide-react"
import Link from "next/link"
import { AddToCartButton } from "@/components/customer/add-to-cart-button"
import { WishlistButton } from "@/components/customer/wishlist-button"
import { formatCurrency } from "@/lib/utils"
import { CartCompatibleProduct } from "@/lib/dummyjson/types"

interface GlobalFindsProductDetailProps {
  product: CartCompatibleProduct
}

export function GlobalFindsProductDetail({ product }: GlobalFindsProductDetailProps) {
  const [activeImage, setActiveImage] = useState(0)
  const hasDiscount = product.comparePrice > product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight className="size-3" />
        <Link href="/global-finds" className="hover:text-primary transition-colors">Global Finds</Link>
        <ChevronRight className="size-3" />
        <span className="text-primary-700 line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Gallery */}
        <div>
          <div className="relative overflow-hidden rounded-2xl border border-border bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images[activeImage]}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
            {hasDiscount && (
              <span className="absolute left-3 top-3 rounded-lg bg-destructive px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                {discountPercent}% OFF
              </span>
            )}
            <WishlistButton
              productId={product._id}
              size="md"
              className="absolute right-3 top-3 bg-white/90 rounded-full"
            />
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`relative shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                    i === activeImage
                      ? "border-primary"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`${product.name} ${i + 1}`} className="size-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-primary-700">
              <Globe className="size-3" />
              Global Brand
            </span>
            {product.brand && (
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {product.brand}
              </span>
            )}
          </div>

          <h1 className="text-xl font-bold text-foreground md:text-2xl">
            {product.name}
          </h1>

          {product.rating != null && (
            <div className="mt-2 flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-md bg-primary-500 px-1.5 py-0.5 text-xs font-bold text-white">
                {product.rating}
                <Star className="size-3 fill-white" />
              </span>
              <span className="text-xs text-muted-foreground">
                {product.reviewCount} reviews
              </span>
            </div>
          )}

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-primary-700">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-sm text-muted-foreground line-through">
                  {formatCurrency(product.comparePrice)}
                </span>
                <span className="text-sm font-semibold text-primary-600">
                  Save {formatCurrency(product.comparePrice - product.price)}
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <div className="mt-2">
            {product.stock <= 0 ? (
              <p className="text-xs font-medium text-destructive">Out of stock</p>
            ) : product.stock <= 5 ? (
              <p className="text-xs font-medium text-destructive">Only {product.stock} left</p>
            ) : (
              <p className="text-xs font-medium text-success">In stock</p>
            )}
          </div>

          {/* Description */}
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          {/* Add to cart */}
          <div className="mt-6">
            <AddToCartButton
              productId={product._id}
              name={product.name}
              price={product.price}
              image={product.images[0]}
              className="h-12"
            />
          </div>

          {/* Trust info */}
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <div className="flex flex-col items-start gap-1 rounded-xl border border-border bg-surface p-3">
              <Truck className="size-4 text-primary" />
              <p className="text-[10px] font-semibold text-foreground">Delivery</p>
              <p className="text-[10px] text-muted-foreground">3–5 business days</p>
            </div>
            <div className="flex flex-col items-start gap-1 rounded-xl border border-border bg-surface p-3">
              <RotateCcw className="size-4 text-primary" />
              <p className="text-[10px] font-semibold text-foreground">Returns</p>
              <p className="text-[10px] text-muted-foreground line-clamp-2">{product.returnPolicy}</p>
            </div>
            <div className="flex flex-col items-start gap-1 rounded-xl border border-border bg-surface p-3">
              <ShieldCheck className="size-4 text-primary" />
              <p className="text-[10px] font-semibold text-foreground">Authenticity</p>
              <p className="text-[10px] text-muted-foreground">Verified supplier</p>
            </div>
          </div>

          {/* Meta */}
          <div className="mt-4 rounded-xl border border-border bg-surface p-3 text-xs text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <Package className="size-3.5 text-primary" />
              SKU: {product.sku}
              {product.weight > 0 && <span> &middot; Weight: {product.weight}kg</span>}
            </p>
            {product.tags.length > 0 && (
              <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {product.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-700">
                    {tag}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}