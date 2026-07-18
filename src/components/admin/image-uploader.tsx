"use client"

import { useState, useRef, type DragEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, X, ImageIcon, Link as LinkIcon } from "lucide-react"

interface ImageUploaderProps {
  images: string[]
  onChange: (images: string[]) => void
}

export function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [urlInput, setUrlInput] = useState("")
  const [showUrlInput, setShowUrlInput] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function uploadFile(file: File) {
    if (!file.type.startsWith("image/")) return

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    if (!cloudName) return

    setUploading(true)
    try {
      const sigRes = await fetch("/api/admin/upload")
      if (!sigRes.ok) return
      const { timestamp, signature, apiKey } = await sigRes.json()

      const formData = new FormData()
      formData.append("file", file)
      formData.append("api_key", apiKey)
      formData.append("timestamp", String(timestamp))
      formData.append("signature", signature)
      formData.append("folder", "zoeport")

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData },
      )
      const data = await res.json()
      if (data.secure_url) {
        onChange([...images, data.secure_url])
      }
    } catch {
      /* silent */
    } finally {
      setUploading(false)
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
    e.target.value = ""
  }

  function removeImage(idx: number) {
    onChange(images.filter((_, i) => i !== idx))
  }

  function addUrl() {
    const url = urlInput.trim()
    if (url && /^https?:\/\//i.test(url)) {
      onChange([...images, url])
      setUrlInput("")
      setShowUrlInput(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <AnimatePresence>
          {images.map((url, i) => (
            <motion.div
              key={url}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="relative size-20 rounded-lg border border-border overflow-hidden group"
            >
              <img
                src={url}
                alt=""
                className="size-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect fill='%23f1f5f7' width='80' height='80'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b0' font-size='10'>Error</text></svg>"
                }}
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-0.5 right-0.5 flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity active:scale-90"
                aria-label="Remove image"
              >
                <X className="size-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Upload zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed transition-colors ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
          }`}
        >
          {uploading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            >
              <Upload className="size-5 text-muted-foreground" />
            </motion.div>
          ) : (
            <>
              <ImageIcon className="size-5 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground text-center leading-tight px-0.5">
                Tap or drag
              </span>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>

        {/* URL add button */}
        {!showUrlInput && (
          <button
            type="button"
            onClick={() => setShowUrlInput(true)}
            className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors"
          >
            <LinkIcon className="size-5 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground text-center leading-tight">
              Paste URL
            </span>
          </button>
        )}
      </div>

      {/* URL input */}
      <AnimatePresence>
        {showUrlInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://example.com/image.jpg"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addUrl()}
                className="flex-1 rounded-lg border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-primary transition-colors"
              />
              <button
                type="button"
                onClick={addUrl}
                className="rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground active:scale-[0.97] transition-transform"
              >
                Add
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
