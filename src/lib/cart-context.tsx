"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from "react"

export interface CartItem {
  id: string
  name: string
  price: number
  comparePrice?: number | null
  quantity: number
  image?: string
  unit?: string | null
}

interface CartContextType {
  items: CartItem[]
  itemCount: number
  subtotal: number
  delivery: number
  handling: number
  discount: number
  grandTotal: number
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
}

const FREE_DELIVERY_THRESHOLD = 500
const DELIVERY_FEE = 50
const HANDLING_FEE = 20
const STORAGE_KEY = "zoeport_cart"

const CartContext = createContext<CartContextType | null>(null)

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveCart(items: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {}
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  useEffect(() => {
    saveCart(items)
  }, [items])

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
  const handling = items.length > 0 ? HANDLING_FEE : 0
  const discount = items.reduce(
    (sum, i) =>
      i.comparePrice && i.comparePrice > i.price
        ? sum + (i.comparePrice - i.price) * i.quantity
        : sum,
    0,
  )
  const grandTotal = useMemo(
    () => Math.max(0, subtotal + delivery + handling - discount),
    [subtotal, delivery, handling, discount],
  )

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) {
        return prev.map((i) =>
          i.id === item.id
            ? { ...i, quantity: i.quantity + item.quantity }
            : i,
        )
      }
      return [...prev, item]
    })
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, quantity } : i)),
    )
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        delivery,
        handling,
        discount,
        grandTotal,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}
