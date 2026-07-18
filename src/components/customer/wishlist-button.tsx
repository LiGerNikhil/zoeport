"use client"

import { useSession } from "next-auth/react"
import { Heart } from "lucide-react"
import { cn } from "@/lib/utils"
import { useWishlist } from "@/lib/wishlist-context"

interface WishlistButtonProps {
  productId: string
  className?: string
  size?: "sm" | "md"
}

export function WishlistButton({ productId, className, size = "md" }: WishlistButtonProps) {
  const { data: session } = useSession()
  const { isWishlisted, toggle, loading } = useWishlist()
  const active = isWishlisted(productId)

  if (!session?.user?.id) return null

  const sizeClasses = size === "sm" ? "size-8" : "size-10"

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(productId)
      }}
      disabled={loading}
      className={cn(
        "flex items-center justify-center rounded-full transition-all active:scale-90",
        sizeClasses,
        active
          ? "bg-destructive/10 text-destructive"
          : "bg-background/80 text-muted-foreground hover:text-destructive hover:bg-destructive/5",
        className,
      )}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart
        className={cn(
          "transition-all",
          size === "sm" ? "size-4" : "size-5",
          active && "fill-current",
        )}
      />
    </button>
  )
}
