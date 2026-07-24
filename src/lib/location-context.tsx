"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"

export interface UserLocation {
  city: string
  state?: string
  source: "gps" | "manual"
}

interface LocationContextType {
  location: UserLocation | null
  hasPrompted: boolean
  setLocation: (loc: UserLocation) => void
  clearLocation: () => void
  requestLocation: () => void
}

const STORAGE_KEY = "zoeport_location"

const LocationContext = createContext<LocationContextType | null>(null)

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocationState] = useState<UserLocation | null>(null)
  const [hasPrompted, setHasPrompted] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        setLocationState(JSON.parse(stored))
        setHasPrompted(true)
      } else {
        setHasPrompted(false)
      }
    } catch {
      setHasPrompted(false)
    }
    setReady(true)
  }, [])

  const setLocation = useCallback((loc: UserLocation) => {
    setLocationState(loc)
    setHasPrompted(true)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(loc))
    } catch {}
  }, [])

  const clearLocation = useCallback(() => {
    setLocationState(null)
    setHasPrompted(false)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {}
  }, [])

  const requestLocation = useCallback(() => {
    setHasPrompted(false)
  }, [])

  if (!ready) return null

  return (
    <LocationContext.Provider
      value={{ location, hasPrompted, setLocation, clearLocation, requestLocation }}
    >
      {children}
    </LocationContext.Provider>
  )
}

export function useLocation() {
  const ctx = useContext(LocationContext)
  if (!ctx) throw new Error("useLocation must be used within LocationProvider")
  return ctx
}
