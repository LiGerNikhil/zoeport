"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { springStiff } from "@/lib/motion"

interface BannerData {
  _id: string
  title: string
  subtitle?: string
  image: string
  link?: string
}

interface BannerCarouselProps {
  banners: BannerData[]
}

export function BannerCarousel({ banners }: BannerCarouselProps) {
  const [current, setCurrent] = useState(0)
  const [slideWidth, setSlideWidth] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setSlideWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const startTimer = useCallback(() => {
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setCurrent((p) => (p + 1) % banners.length)
    }, 4000)
  }, [banners.length])

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  useEffect(() => {
    startTimer()
    return stopTimer
  }, [startTimer, stopTimer])

  function goTo(index: number) {
    setCurrent(index)
    startTimer()
  }

  function handleDragEnd(_: any, info: { offset: { x: number } }) {
    const threshold = 60
    if (info.offset.x < -threshold && current < banners.length - 1) {
      goTo(current + 1)
    } else if (info.offset.x > threshold && current > 0) {
      goTo(current - 1)
    }
    startTimer()
  }

  if (banners.length === 0) return null

  return (
    <div className="relative overflow-hidden rounded-2xl" ref={containerRef}>
      <motion.div
        className="flex"
        drag={slideWidth ? "x" : false}
        dragConstraints={
          slideWidth
            ? { left: -(banners.length - 1) * slideWidth, right: 0 }
            : undefined
        }
        dragElastic={0.15}
        onDragStart={stopTimer}
        onDragEnd={handleDragEnd}
        animate={slideWidth ? { x: -current * slideWidth } : { x: 0 }}
        transition={springStiff}
      >
        {banners.map((b) => (
          <div key={b._id} className="relative w-full shrink-0">
            <div className="aspect-[2.2/1] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
              {b.image ? (
                <img
                  src={b.image}
                  alt={b.title}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="absolute inset-0 flex flex-col justify-end p-5 bg-gradient-to-t from-black/40 to-transparent rounded-2xl">
              <h2 className="text-lg font-bold text-foreground drop-shadow-sm">{b.title}</h2>
              {b.subtitle && (
                <p className="mt-1 text-sm text-muted-foreground">{b.subtitle}</p>
              )}
            </div>
          </div>
        ))}
      </motion.div>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
        {banners.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            className={`h-3 rounded-full transition-all duration-300 ${
              i === current ? "w-6 bg-primary" : "w-3 bg-foreground/20"
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
