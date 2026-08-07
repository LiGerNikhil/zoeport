"use client"

import { useMemo, useState } from "react"
import { BadgeCheck, MapPin, Star, Store, ChevronRight } from "lucide-react"
import Link from "next/link"
import { ProductCard } from "./product-card"
import {
  TOP_RETAILERS,
  distributeRetailerProducts,
  type RetailerProduct,
} from "@/lib/top-retailers"

interface TopRetailersSectionProps {
  products: RetailerProduct[]
}

export function TopRetailersSection({ products }: TopRetailersSectionProps) {
  const [activeId, setActiveId] = useState<string>("all")

  const groups = useMemo(() => distributeRetailerProducts(products), [products])

  const visible = useMemo(() => {
    if (activeId === "all") return groups
    const group = groups.find((g) => g.retailer.id === activeId)
    return group ? [group] : []
  }, [groups, activeId])

  const totalProducts = groups.reduce((sum, g) => sum + g.products.length, 0)

  if (totalProducts === 0) return null

  return (
    <section aria-labelledby="top-retailers-heading" className="rounded-3xl bg-surface/60 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            <Store className="size-3.5" />
            Trusted Sellers
          </span>
          <h2
            id="top-retailers-heading"
            className="mt-1 text-base font-bold text-foreground md:text-lg"
          >
            Shop with our Top Retailers
          </h2>
          <p className="text-xs text-muted-foreground">
            {totalProducts}+ curated products from {groups.length} handpicked stores
          </p>
        </div>
        <Link
          href="/categories"
          className="flex min-h-[44px] items-center gap-0.5 text-xs font-medium text-primary active:scale-95 transition-transform"
        >
          See all
          <ChevronRight className="size-3.5" />
        </Link>
      </div>

      {/* Retailer strip */}
      <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        <button
          type="button"
          onClick={() => setActiveId("all")}
          className={`flex min-h-[44px] shrink-0 items-center rounded-xl border px-4 text-xs font-semibold transition-all active:scale-95 ${
            activeId === "all"
              ? "border-primary bg-primary text-primary-foreground shadow-sm"
              : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
          }`}
        >
          All stores
        </button>
        {groups.map(({ retailer }) => {
          const isActive = activeId === retailer.id
          return (
            <button
              key={retailer.id}
              type="button"
              onClick={() => setActiveId(retailer.id)}
              className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3 text-left transition-all active:scale-95 ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-background hover:border-primary/40"
              }`}
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-extrabold text-white ${
                  isActive ? "from-white/25 to-white/10" : retailer.accent
                }`}
              >
                {retailer.initials}
              </span>
              <span className="leading-tight">
                <span className="block text-xs font-bold">{retailer.businessName}</span>
                <span
                  className={`flex items-center gap-0.5 text-[10px] font-medium ${
                    isActive ? "text-primary-foreground/90" : "text-muted-foreground"
                  }`}
                >
                  <Star className="size-2.5 fill-current" />
                  {retailer.rating}
                  <span className="opacity-70">({retailer.reviewCount})</span>
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Active retailer detail card */}
      {activeId !== "all" && visible[0] && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-3.5">
          <div className="flex items-center gap-3">
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-extrabold text-white ${visible[0].retailer.accent}`}
            >
              {visible[0].retailer.initials}
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                {visible[0].retailer.businessName}
                <BadgeCheck className="size-4 text-primary" />
              </p>
              <p className="text-xs text-muted-foreground">{visible[0].retailer.tagline}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                <MapPin className="size-3" />
                {visible[0].retailer.location}
              </p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="flex items-center justify-end gap-1 text-sm font-bold text-foreground">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {visible[0].retailer.rating}
            </p>
            <p className="text-[10px] text-muted-foreground">
              {visible[0].retailer.reviewCount} reviews
            </p>
          </div>
        </div>
      )}

      {/* Product cards */}
      <div className="mt-3 flex flex-col gap-3 lg:flex-row">
        {visible.map(({ retailer, products: retailerProducts }) => (
          <div key={retailer.id} className="min-w-0 flex-1">
            <div className="flex gap-3 overflow-x-auto scrollbar-hide">
              {retailerProducts.map((product) => (
                <div key={product._id} className="w-[170px] shrink-0 sm:w-[190px] lg:flex-1">
                  <ProductCard
                    product={product}
                    retailerLabel={retailer.businessName}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function TopRetailersSectionSkeleton() {
  return (
    <section aria-label="Top retailers loading" className="rounded-3xl bg-surface/60 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-3 w-24 rounded bg-primary-100/60 animate-pulse" />
          <div className="h-5 w-52 rounded bg-primary-100/60 animate-pulse" />
        </div>
        <div className="h-4 w-12 rounded bg-primary-100/60 animate-pulse" />
      </div>
      <div className="mt-3 flex gap-2 overflow-hidden">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-11 w-36 shrink-0 rounded-xl bg-primary-100/60 animate-pulse" />
        ))}
      </div>
      <div className="mt-3 flex gap-3 overflow-hidden">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="w-[170px] shrink-0">
            <div className="aspect-square w-full rounded-xl bg-primary-100/60 animate-pulse" />
            <div className="mt-2 h-3 w-1/2 rounded bg-primary-100/60 animate-pulse" />
            <div className="mt-1 h-4 w-3/4 rounded bg-primary-100/60 animate-pulse" />
            <div className="mt-3 h-10 w-full rounded-lg bg-primary-100/60 animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  )
}
