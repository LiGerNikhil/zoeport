"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { springStiff } from "@/lib/motion"

interface ProductGalleryProps {
  images: string[]
  name: string
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [current, setCurrent] = useState(0)
  const [slideWidth, setSlideWidth] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined)

  const displayImages = images.length > 0 ? images : ["placeholder"]

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) =>
      setSlideWidth(entry.contentRect.width),
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const startTimer = useCallback(() => {
    clearInterval(timerRef.current)
    if (displayImages.length <= 1) return
    timerRef.current = setInterval(() => {
      setCurrent((p) => (p + 1) % displayImages.length)
    }, 4000)
  }, [displayImages.length])

  const stopTimer = useCallback(() => clearInterval(timerRef.current), [])

  useEffect(() => {
    startTimer()
    return stopTimer
  }, [startTimer, stopTimer])

  function goTo(index: number) {
    setCurrent(index)
    startTimer()
  }

  function handleDragEnd(_: unknown, info: { offset: { x: number } }) {
    const threshold = 60
    if (info.offset.x < -threshold && current < displayImages.length - 1) {
      goTo(current + 1)
    } else if (info.offset.x > threshold && current > 0) {
      goTo(current - 1)
    }
    startTimer()
  }

  return (
    <div
      ref={containerRef}
      className="relative -mx-4 overflow-hidden bg-surface"
    >
      {/* Slides */}
      <motion.div
        className="flex"
        drag={displayImages.length > 1 && slideWidth ? "x" : false}
        dragConstraints={
          slideWidth
            ? { left: -(displayImages.length - 1) * slideWidth, right: 0 }
            : undefined
        }
        dragElastic={0.15}
        onDragStart={stopTimer}
        onDragEnd={handleDragEnd}
        animate={slideWidth ? { x: -current * slideWidth } : { x: 0 }}
        transition={springStiff}
        style={{ transform: "none" }}
      >
        {displayImages.map((src, i) => (
          <div
            key={i}
            className="relative flex w-full shrink-0 items-center justify-center"
          >
            {src === "placeholder" ? (
              <div className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                <span className="text-6xl font-bold text-primary/20">
                  {name.charAt(0)}
                </span>
              </div>
            ) : (
              <div className="aspect-square w-full bg-cover bg-center" />
            )}
          </div>
        ))}
      </motion.div>

      {/* Dots */}
      {displayImages.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
          {displayImages.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              className={`h-3 rounded-full transition-all duration-300 ${
                i === current ? "w-6 bg-primary" : "w-3 bg-foreground/20"
              }`}
              aria-label={`Image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
