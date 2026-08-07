"use client"

import { useMemo, useState, useRef, useEffect, useCallback } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Sparkles,
  Truck,
  RotateCcw,
  ShieldCheck,
  Star,
  ArrowRight,
  BadgeCheck,
} from "lucide-react"
import Link from "next/link"
import { ProductCard } from "./product-card"
import { CartCompatibleProduct, DummyCategory } from "@/lib/dummyjson/types"

interface GlobalFindsSectionProps {
  products: CartCompatibleProduct[]
  categories: DummyCategory[]
}

export function GlobalFindsSection({ products, categories }: GlobalFindsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all")
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const filteredProducts = useMemo(
    () =>
      activeCategory === "all"
        ? products
        : products.filter(
            (p) => p.category.toLowerCase() === activeCategory.toLowerCase(),
          ),
    [products, activeCategory],
  )

  const stats = useMemo(() => {
    const brands = new Set(products.map((p) => p.brand).filter(Boolean))
    const withRating = products.filter((p) => p.rating > 0)
    const avgRating = withRating.length
      ? withRating.reduce((a, p) => a + p.rating, 0) / withRating.length
      : 0
    const withDiscount = products.filter((p) => p.comparePrice > p.price)
    const avgDiscount = withDiscount.length
      ? Math.round(
          withDiscount.reduce(
            (a, p) => a + ((p.comparePrice - p.price) / p.comparePrice) * 100,
            0,
          ) / withDiscount.length,
        )
      : 0
    return {
      brands: brands.size,
      avgRating,
      avgDiscount,
    }
  }, [products])

  const checkScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 10)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    checkScroll()
    el.addEventListener("scroll", checkScroll)
    const ro = new ResizeObserver(checkScroll)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", checkScroll)
      ro.disconnect()
    }
  }, [checkScroll, filteredProducts.length])

  function scroll(amount: number) {
    scrollRef.current?.scrollBy({ left: amount, behavior: "smooth" })
  }

  const topCategories = categories.slice(0, 14)

  return (
    <section aria-labelledby="global-finds-heading" className="rounded-3xl bg-primary-50/50 p-4 md:p-6">
      {/* ── Hero band ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white shadow-lg md:rounded-3xl">
        {/* Decorative circles */}
        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 right-24 size-64 rounded-full bg-emerald-300/10 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute left-1/3 top-0 h-full w-px bg-white/10" aria-hidden />
        <div className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-white/5" aria-hidden />

        <div className="relative p-5 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                <Globe className="size-3.5" />
                International Collection
              </span>
              <h2
                id="global-finds-heading"
                className="mt-3 text-2xl font-extrabold tracking-tight text-white md:text-3xl"
              >
                Global Finds
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-100 md:text-base">
                Curated products from top international brands — quality checked, duty handled,
                and delivered to your doorstep.
              </p>

              {/* Stats */}
              <div className="mt-5 flex flex-wrap gap-2.5">
                <div className="rounded-xl bg-white/10 px-3.5 py-2 backdrop-blur-sm">
                  <p className="text-base font-extrabold leading-none text-white">{products.length}+</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-primary-100">
                    Products
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-3.5 py-2 backdrop-blur-sm">
                  <p className="text-base font-extrabold leading-none text-white">{stats.brands}</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-primary-100">
                    Global Brands
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-3.5 py-2 backdrop-blur-sm">
                  <p className="text-base font-extrabold leading-none text-white">{categories.length}</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-primary-100">
                    Categories
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-3.5 py-2 backdrop-blur-sm">
                  <p className="flex items-center gap-1 text-base font-extrabold leading-none text-white">
                    {stats.avgRating.toFixed(1)}
                    <Star className="size-3.5 fill-amber-300 text-amber-300" />
                  </p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-primary-100">
                    Avg Rating
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <Link
                href="/global-finds"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-primary-700 shadow-sm transition-all hover:bg-primary-50 active:scale-95"
              >
                Explore Global Finds
                <ArrowRight className="size-4" />
              </Link>
              {stats.avgDiscount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-semibold text-amber-200">
                  <Sparkles className="size-3.5" />
                  Up to {stats.avgDiscount}% off curated picks
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Category filter pills ── */}
      <div className="mt-5 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
            activeCategory === "all"
              ? "border-primary bg-primary text-primary-foreground shadow-sm"
              : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
          }`}
        >
          All
          <span className="ml-1.5 rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] font-bold">
            {products.length}
          </span>
        </button>
        {topCategories.map((cat) => {
          const isActive = activeCategory === cat.name.toLowerCase()
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveCategory(cat.name.toLowerCase())}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
              }`}
            >
              {cat.name}
              <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${isActive ? "bg-white/20" : "bg-black/5"}`}>
                {cat.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Section header + arrows ── */}
      <div className="mt-2 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-foreground md:text-lg">
            {activeCategory === "all" ? "Trending International Picks" : activeCategory}
          </h3>
          <p className="text-xs text-muted-foreground">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""} in this selection
          </p>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => scroll(-320)}
            disabled={!canScrollLeft}
            className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-all hover:border-primary/40 hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
            aria-label="Scroll left"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll(320)}
            disabled={!canScrollRight}
            className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-all hover:border-primary/40 hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
            aria-label="Scroll right"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* ── Product scroll row ── */}
      <div className="relative mt-3">
        <div
          ref={scrollRef}
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scrollbar-hide px-4 md:-mx-6 md:px-6"
          role="region"
          aria-label="Global Finds products"
        >
          {filteredProducts.slice(0, 20).map((product) => (
            <div key={product._id} className="w-[170px] shrink-0 snap-start sm:w-[190px]">
              <ProductCard product={product} href={`/global-finds/${product._id.replace("api-", "")}`} />
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div className="flex w-full min-w-[220px] items-center justify-center py-12 text-center text-sm text-muted-foreground">
              No products in this category yet
            </div>
          )}
        </div>
      </div>

      {/* ── Mobile "View all" ── */}
      <div className="mt-4 text-center md:hidden">
        <Link
          href="/global-finds"
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-primary/30 bg-background px-5 text-sm font-semibold text-primary transition-all active:scale-95"
        >
          View all Global Finds
          <ChevronRight className="size-4" />
        </Link>
      </div>

      {/* ── Trust strip ── */}
      <div className="mt-5 grid grid-cols-1 gap-2 rounded-2xl border border-border bg-background p-4 sm:grid-cols-3 sm:gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <BadgeCheck className="size-4.5 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Verified global brands</p>
            <p className="text-[10px] text-muted-foreground">Authenticity guaranteed</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Truck className="size-4.5 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Fast international delivery</p>
            <p className="text-[10px] text-muted-foreground">3–5 business days</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <RotateCcw className="size-4.5 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Easy returns</p>
            <p className="text-[10px] text-muted-foreground">Shop with confidence</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function GlobalFindsSectionSkeleton() {
  return (
    <section aria-label="Global Finds loading" className="rounded-3xl bg-primary-50/50 p-4 md:p-6">
      <div className="h-40 rounded-2xl bg-primary-100/60 animate-pulse md:h-48" />
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-9 w-20 rounded-full bg-primary-100/60 shrink-0 animate-pulse" />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="h-5 w-44 bg-primary-100/60 rounded animate-pulse" />
      </div>
      <div className="-mx-4 mt-3 flex gap-3 overflow-x-auto px-4 md:-mx-6 md:px-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="w-[170px] shrink-0">
            <div className="aspect-square w-full rounded-xl bg-primary-100/60 animate-pulse" />
            <div className="mt-2 h-4 w-3/4 rounded bg-primary-100/60 animate-pulse" />
            <div className="mt-1 h-3 w-1/2 rounded bg-primary-100/60 animate-pulse" />
            <div className="mt-3 h-10 w-full rounded-full bg-primary-100/60 animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  )
}
