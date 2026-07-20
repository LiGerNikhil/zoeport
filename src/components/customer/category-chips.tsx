"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"

interface CategoryData {
  _id: string
  name: string
  slug: string
  image?: string
}

interface CategoryChipsProps {
  categories: CategoryData[]
  active?: string
  onSelect?: (slug: string) => void
}

export function CategoryChips({ categories, active, onSelect }: CategoryChipsProps) {
  if (categories.length === 0) return null

  return (
    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3 md:gap-4">
      {categories.map((cat) => {
        const content = (
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={cn(
                "flex size-14 sm:size-16 md:size-[68px] items-center justify-center rounded-full overflow-hidden border-2 transition-all active:scale-95",
                active === cat.slug
                  ? "border-primary shadow-md shadow-primary/20"
                  : "border-transparent bg-surface-secondary",
              )}
            >
              {cat.image ? (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="size-full object-cover"
                />
              ) : (
                <span className="text-lg sm:text-xl font-bold text-primary/40">
                  {cat.name.charAt(0)}
                </span>
              )}
            </div>
            <span
              className={cn(
                "text-[10px] sm:text-[11px] font-medium text-center leading-tight line-clamp-2",
                active === cat.slug ? "text-primary" : "text-muted-foreground",
              )}
            >
              {cat.name}
            </span>
          </div>
        )

        if (onSelect) {
          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => onSelect(cat.slug)}
              className="p-0 border-0 bg-transparent cursor-pointer"
            >
              {content}
            </button>
          )
        }

        return (
          <Link key={cat._id} href={`/categories/${cat.slug}`}>
            {content}
          </Link>
        )
      })}
    </div>
  )
}
