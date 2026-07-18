"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Search, Clock, X, FileSearch } from "lucide-react"
import { useDebounce } from "@/hooks/use-debounce"
import { EmptyState } from "@/components/ui/empty-state"
import { springSlideUp, slideUpIn } from "@/lib/motion"
import { SearchResultItem } from "./search-result-item"
import { SearchSkeleton } from "./search-skeleton"

interface SearchOverlayProps {
  open: boolean
  onClose: () => void
}

const RECENT_KEY = "zoeport_recent_searches"
const MAX_RECENT = 6

function getRecent(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveRecent(query: string) {
  const prev = getRecent().filter((s) => s !== query)
  const next = [query, ...prev].slice(0, MAX_RECENT)
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
}

function removeRecent(query: string) {
  const next = getRecent().filter((s) => s !== query)
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [recent, setRecent] = useState<string[]>([])
  const debouncedQuery = useDebounce(query, 300)

  useEffect(() => {
    if (open) {
      setQuery("")
      setResults([])
      setRecent(getRecent())
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([])
      return
    }

    const controller = new AbortController()
    setLoading(true)

    fetch(`/api/products?search=${encodeURIComponent(debouncedQuery)}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        setResults(data)
        setLoading(false)
        saveRecent(debouncedQuery)
        setRecent(getRecent())
      })
      .catch(() => setLoading(false))

    return () => controller.abort()
  }, [debouncedQuery])

  const showRecent = !debouncedQuery || debouncedQuery.length < 2

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          variants={slideUpIn}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={springSlideUp}
          className="fixed inset-0 z-50 flex flex-col bg-background safe-padding-y"
        >
          {/* Header with input */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
              aria-label="Close search"
            >
              <ArrowLeft className="size-5" />
            </button>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                autoComplete="off"
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center justify-center min-w-[44px] min-h-[44px] text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {showRecent ? (
              /* Recent searches */
              <div className="px-4 pt-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recent searches
                </h3>
                {recent.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No recent searches
                  </p>
                ) : (
                  <div className="space-y-1">
                    {recent.map((term) => (
                      <div key={term} className="flex items-center gap-2 group">
                        <button
                          type="button"
                          onClick={() => setQuery(term)}
                          className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground hover:bg-accent transition-colors"
                        >
                          <Clock className="size-4 text-muted-foreground shrink-0" />
                          <span className="truncate">{term}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeRecent(term)
                            setRecent(getRecent())
                          }}
                          className="mr-1 flex min-w-[44px] min-h-[44px] shrink-0 items-center justify-center rounded-full text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-accent transition-all"
                          aria-label={`Remove ${term}`}
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Results */
              <div className="pt-3">
                {loading ? (
                  <SearchSkeleton />
                ) : results.length === 0 ? (
                  <EmptyState
                    icon={FileSearch}
                    title={`No results for "${debouncedQuery}"`}
                    description="Try a different search term"
                    compact
                  />
                ) : (
                  <div className="divide-y divide-border px-4">
                    {results.map((product) => (
                      <SearchResultItem
                        key={product._id}
                        {...product}
                        query={debouncedQuery}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
