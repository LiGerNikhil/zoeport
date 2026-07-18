"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react"
import { useSession } from "next-auth/react"

interface WishlistContextType {
  wishlistIds: Set<string>
  loading: boolean
  toggle: (productId: string) => Promise<void>
  isWishlisted: (productId: string) => boolean
  refresh: () => Promise<void>
}

const WishlistContext = createContext<WishlistContextType | null>(null)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession()
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    if (!session?.user?.id) {
      setWishlistIds(new Set())
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/wishlist")
      if (res.ok) {
        const data = await res.json()
        setWishlistIds(new Set((data.items ?? []).map((i: any) => i._id)))
      }
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [session?.user?.id])

  useEffect(() => {
    refresh()
  }, [refresh])

  const toggle = useCallback(async (productId: string) => {
    const prev = wishlistIds.has(productId)
    setWishlistIds((prevSet) => {
      const next = new Set(prevSet)
      if (prev) next.delete(productId)
      else next.add(productId)
      return next
    })
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      })
      if (!res.ok) {
        setWishlistIds((prevSet) => {
          const next = new Set(prevSet)
          if (prev) next.add(productId)
          else next.delete(productId)
          return next
        })
      }
    } catch {
      setWishlistIds((prevSet) => {
        const next = new Set(prevSet)
        if (prev) next.add(productId)
        else next.delete(productId)
        return next
      })
    }
  }, [wishlistIds])

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.has(productId),
    [wishlistIds],
  )

  return (
    <WishlistContext.Provider value={{ wishlistIds, loading, toggle, isWishlisted, refresh }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider")
  return ctx
}
