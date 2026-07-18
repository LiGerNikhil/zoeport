"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Pencil, Trash2, X, ImageIcon, ToggleLeft, ToggleRight, Images } from "lucide-react"
import { cn } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"
import { ImageUploader } from "./image-uploader"
import { springSlideIn } from "@/lib/motion"

/* ── Types ── */

interface Banner {
  _id: string
  title: string
  subtitle: string
  image: string
  targetType: string
  targetSlug: string
  link: string
  isActive: boolean
  order: number
  startDate: string | null
  endDate: string | null
}

const TARGET_OPTIONS = [
  { value: "none", label: "No link" },
  { value: "product", label: "Product" },
  { value: "category", label: "Category" },
  { value: "url", label: "Custom URL" },
]

/* ── Form state ── */

interface FormState {
  title: string
  subtitle: string
  image: string
  targetType: string
  targetSlug: string
  link: string
  isActive: boolean
  order: string
}

const emptyForm: FormState = {
  title: "",
  subtitle: "",
  image: "",
  targetType: "none",
  targetSlug: "",
  link: "",
  isActive: true,
  order: "0",
}

/* ── Component ── */

export function BannersList() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)

  const fetchBanners = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/banners")
      if (res.ok) {
        const data = await res.json()
        setBanners(data.banners ?? [])
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBanners()
  }, [fetchBanners])

  /* ── Form open/close ── */

  function openAdd() {
    setEditId(null)
    setForm(emptyForm)
    setFormOpen(true)
    setError("")
  }

  function openEdit(b: Banner) {
    setEditId(b._id)
    setForm({
      title: b.title,
      subtitle: b.subtitle ?? "",
      image: b.image,
      targetType: b.targetType ?? "none",
      targetSlug: b.targetSlug ?? "",
      link: b.link ?? "",
      isActive: b.isActive,
      order: String(b.order ?? 0),
    })
    setFormOpen(true)
    setError("")
  }

  /* ── Save ── */

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title || !form.image) {
      setError("Title and image are required")
      return
    }
    setSaving(true)
    setError("")

    try {
      const url = editId ? `/api/admin/banners/${editId}` : "/api/admin/banners"
      const method = editId ? "PATCH" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          order: parseInt(form.order, 10) || 0,
        }),
      })
      if (res.ok) {
        setFormOpen(false)
        fetchBanners()
      } else {
        const d = await res.json()
        setError(d.error ?? "Failed to save")
      }
    } catch {
      setError("Network error")
    } finally {
      setSaving(false)
    }
  }

  /* ── Toggle active ── */

  async function toggleActive(b: Banner) {
    setToggling(b._id)
    try {
      const res = await fetch(`/api/admin/banners/${b._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !b.isActive }),
      })
      if (res.ok) {
        setBanners((prev) =>
          prev.map((x) =>
            x._id === b._id ? { ...x, isActive: !x.isActive } : x,
          ),
        )
      }
    } catch {
      /* silent */
    } finally {
      setToggling(null)
    }
  }

  /* ── Delete ── */

  async function handleDelete(id: string) {
    if (!confirm("Delete this banner?")) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" })
      if (res.ok) fetchBanners()
    } catch {
      /* silent */
    } finally {
      setDeleting(null)
    }
  }

  /* ── Render ── */

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {banners.length} banner{banners.length !== 1 ? "s" : ""}
        </p>
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
        >
          <Plus className="size-4" />
          Add
        </button>
      </div>

      {/* Banner cards */}
      <div className="space-y-3">
        {loading ? (
          [1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border overflow-hidden">
              <div className="h-32 bg-muted" />
              <div className="p-4 space-y-2">
                <div className="h-4 w-1/2 bg-muted rounded" />
                <div className="h-3 w-1/3 bg-muted rounded" />
              </div>
            </div>
          ))
        ) : banners.length === 0 ? (
          <EmptyState icon={Images} title="No banners yet" compact />
        ) : (
          <AnimatePresence mode="popLayout">
            {banners.map((b) => (
              <motion.div
                key={b._id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "rounded-xl border overflow-hidden transition-colors",
                  b.isActive ? "border-border bg-surface" : "border-border/60 bg-surface/50 opacity-70",
                )}
              >
                {/* Image preview */}
                <div className="relative h-28 sm:h-36 bg-gradient-to-br from-primary/5 to-primary/10">
                  {b.image && (
                    <img
                      src={b.image}
                      alt=""
                      className="size-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none"
                      }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

                  {/* Badge */}
                  <div className="absolute top-2 left-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium",
                        b.targetType === "none"
                          ? "bg-muted/80 text-muted-foreground"
                          : "bg-white/90 text-foreground",
                      )}
                    >
                      <ImageIcon className="size-3" />
                      {b.targetType === "none" ? "Display only" : b.targetType}
                    </span>
                  </div>

                  {/* Action buttons on image */}
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full bg-white/90 shadow-sm hover:bg-white active:scale-90 transition-all"
                    >
                      <Pencil className="size-4 text-muted-foreground" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b._id)}
                      disabled={deleting === b._id}
                      className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full bg-white/90 shadow-sm hover:bg-white active:scale-90 transition-all disabled:opacity-30"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </button>
                  </div>
                </div>

                {/* Details row */}
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{b.title}</p>
                    {b.subtitle && (
                      <p className="text-xs text-muted-foreground truncate">{b.subtitle}</p>
                    )}
                    {(b.targetSlug || b.link) && (
                      <p className="text-[10px] text-muted-foreground/60 truncate mt-0.5">
                        {b.targetSlug || b.link}
                      </p>
                    )}
                  </div>

                  {/* Active toggle switch */}
                  <button
                    type="button"
                    onClick={() => toggleActive(b)}
                    disabled={toggling === b._id}
                    className="flex items-center gap-1.5 text-xs font-medium disabled:opacity-50 transition-opacity"
                  >
                    {b.isActive ? (
                      <ToggleRight className="size-6 text-primary" />
                    ) : (
                      <ToggleLeft className="size-6 text-muted-foreground" />
                    )}
                    <span className={b.isActive ? "text-primary" : "text-muted-foreground"}>
                      {b.isActive ? "On" : "Off"}
                    </span>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* ── Add/Edit form (full-screen on mobile, modal on desktop) ── */}
      <AnimatePresence>
        {formOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 hidden md:block"
              onClick={() => setFormOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={springSlideIn}
              className="fixed inset-0 z-50 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg md:rounded-2xl md:shadow-xl flex flex-col bg-background overflow-hidden"
            >
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-4">
                <h2 className="text-lg font-bold">
                  {editId ? "Edit Banner" : "Add Banner"}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-all"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Form body */}
              <div className="flex-1 overflow-y-auto px-5 py-5">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Title */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Title *</label>
                    <input
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                      placeholder="Banner title"
                    />
                  </div>

                  {/* Subtitle */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Subtitle</label>
                    <input
                      value={form.subtitle}
                      onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                      placeholder="Subtitle text"
                    />
                  </div>

                  {/* Image upload */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Image *</label>
                    <ImageUploader
                      images={form.image ? [form.image] : []}
                      onChange={(imgs) => setForm({ ...form, image: imgs[imgs.length - 1] ?? "" })}
                    />
                  </div>

                  {/* Target type + slug */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Target Type</label>
                      <select
                        value={form.targetType}
                        onChange={(e) => setForm({ ...form, targetType: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors appearance-none"
                      >
                        {TARGET_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {form.targetType !== "none" && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">
                          {form.targetType === "url" ? "URL" : "Slug"}
                        </label>
                        <input
                          value={form.targetType === "url" ? form.link : form.targetSlug}
                          onChange={(e) =>
                            form.targetType === "url"
                              ? setForm({ ...form, link: e.target.value })
                              : setForm({ ...form, targetSlug: e.target.value })
                          }
                          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                          placeholder={
                            form.targetType === "url"
                              ? "https://…"
                              : "product-slug"
                          }
                        />
                      </div>
                    )}
                  </div>

                  {/* Order */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Display Order</label>
                    <input
                      type="number"
                      min="0"
                      value={form.order}
                      onChange={(e) => setForm({ ...form, order: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                    />
                  </div>

                  {/* Active toggle */}
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="size-4 accent-primary rounded"
                    />
                    Active
                  </label>

                  {error && <ErrorBanner message={error} />}

                  {/* Bottom buttons */}
                  <div className="sticky bottom-0 bg-background pt-2 pb-4 flex gap-3 border-t border-border -mx-5 px-5 mt-6">
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className="flex-1 rounded-xl border border-border py-3 text-sm font-medium hover:bg-accent active:scale-[0.98] transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {saving ? "Saving…" : editId ? "Update" : "Create"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}


