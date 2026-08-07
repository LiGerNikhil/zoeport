"use client"

import { useState, useMemo } from "react"
import { Globe, Search, ChevronDown, Star } from "lucide-react"
import { Container } from "@/components/layout/container"
import { ProductCard } from "@/components/customer/product-card"
import { CartCompatibleProduct, DummyCategory } from "@/lib/dummyjson/types"
import { cn } from "@/lib/utils"

interface GlobalFindsPageClientProps {
  initialProducts: CartCompatibleProduct[]
  initialCategories: DummyCategory[]
}

type SortOption = "popularity" | "price-asc" | "price-desc" | "rating" | "discount"

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "popularity", label: "Popularity" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Rating" },
  { value: "discount", label: "Discount %" },
]

export function GlobalFindsPageClient({
  initialProducts,
  initialCategories,
}: GlobalFindsPageClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<SortOption>("popularity")
  const [maxPrice, setMaxPrice] = useState(0)
  const [minRating, setMinRating] = useState(0)

  const prices = useMemo(() => initialProducts.map((p) => p.price), [initialProducts])

  const filteredProducts = useMemo(() => {
    let result = initialProducts;

    if (activeCategory !== "all") {
      result = result.filter((p) => p.category.toLowerCase() === activeCategory.toLowerCase())
    }

    if (search) {
      const query = search.toLowerCase()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.tags.some((t) => t.toLowerCase().includes(query))
      )
    }

    if (maxPrice > 0) {
      result = result.filter((p) => p.price <= maxPrice)
    }

    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating)
    }

    switch (sort) {
      case "price-asc":
        result = [...result].sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        result = [...result].sort((a, b) => b.price - a.price)
        break
      case "rating":
        result = [...result].sort((a, b) => b.rating - a.rating)
        break
      case "discount":
        result = [...result].sort((a, b) => {
          const aDisc = a.comparePrice > a.price ? (a.comparePrice - a.price) / a.comparePrice : 0
          const bDisc = b.comparePrice > b.price ? (b.comparePrice - b.price) / b.comparePrice : 0
          return bDisc - aDisc
        })
        break
      case "popularity":
      default:
        result = [...result].sort((a, b) => (b.reviewCount * b.rating) - (a.reviewCount * a.rating))
        break
    }

    return result
  }, [initialProducts, activeCategory, search, sort, maxPrice, minRating])

  const maxPriceValue = prices.length > 0 ? Math.max(...prices) : 1000

  return (
    <Container className="py-6">
      {/* Hero */}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-6 text-white shadow-lg sm:p-10">
        <div className="pointer-events-none absolute -right-14 -top-14 size-52 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="relative flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
            <Globe className="size-7" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-100">
              International Collection
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Global Finds
            </h1>
            <p className="mt-1 text-sm text-primary-100">
              International brands, delivered to your door
            </p>
          </div>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search global products, brands, tags..."
            className="w-full rounded-full border border-border bg-white py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
          />
        </div>
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="appearance-none rounded-full border border-border bg-white py-2.5 pl-4 pr-10 text-sm focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      {/* Category Pills */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95",
            activeCategory === "all"
              ? "border-primary bg-primary text-white"
              : "border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-primary"
          )}
        >
          All ({initialProducts.length})
        </button>
        {initialCategories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setActiveCategory(cat.name.toLowerCase())}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95",
              activeCategory === cat.name.toLowerCase()
                ? "border-primary bg-primary text-white"
                : "border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-primary"
            )}
          >
            {cat.name} ({cat.count})
          </button>
        ))}
      </div>

      {/* Filters (desktop sidebar / mobile collapsible) */}
      <div className="mb-6 grid gap-4 md:grid-cols-[220px_1fr]">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold">Filters</h3>

          <div className="mb-4">
            <label className="mb-1.5 block text-xs text-muted-foreground">
              Max Price: ₹{maxPrice > 0 ? maxPrice.toLocaleString("en-IN") : "Any"}
            </label>
            <input
              type="range"
              min={0}
              max={maxPriceValue}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-muted-foreground">
              Minimum Rating: {minRating > 0 ? `${minRating}★` : "Any"}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[0, 3, 3.5, 4, 4.5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setMinRating(rating)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs transition-all",
                    minRating === rating
                      ? "border-primary bg-primary-50 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-primary"
                  )}
                >
                  {rating === 0 ? "Any" : `${rating}★+`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div>
          <div className="mb-3 text-sm text-muted-foreground">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""} found
          </div>
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
              <Globe className="size-10 text-muted-foreground/30" />
              <p className="mt-3 text-sm font-medium text-foreground">No products found</p>
              <p className="text-xs text-muted-foreground">Try adjusting your filters or search</p>
              <button
                type="button"
                onClick={() => { setSearch(""); setActiveCategory("all"); setMaxPrice(0); setMinRating(0) }}
                className="mt-4 rounded-full border border-border bg-white px-4 py-1.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 md:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  )
}