"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, GripVertical, X, ImageIcon, Grid3X3 } from "lucide-react"
import { cn } from "@/lib/utils"
import { EmptyState } from "@/components/ui/empty-state"
import { ErrorBanner } from "@/components/ui/error-banner"
import { springSlideIn } from "@/lib/motion"

interface SubCategory {
  _id?: string
  name: string
  slug: string
  image?: string | null
}

interface Category {
  _id: string
  name: string
  slug: string
  image: string | null
  description: string
  isActive: boolean
  priorityOrder: number
  subCategories: SubCategory[]
}

/* ── Empty form state ── */

function emptySub(): SubCategory {
  return { name: "", slug: "", image: null }
}

interface FormState {
  name: string
  description: string
  image: string
  isActive: boolean
  priorityOrder: string
  subCategories: SubCategory[]
}

const emptyForm: FormState = {
  name: "",
  description: "",
  image: "",
  isActive: true,
  priorityOrder: "0",
  subCategories: [],
}

/* ── Slug helper ── */

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .replace(/^-|-$/g, "")
}

/* ── Component ── */

export function CategoriesList() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/categories")
      if (res.ok) {
        const data = await res.json()
        setCategories(data.categories ?? [])
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  function openAdd() {
    setEditId(null)
    setForm(emptyForm)
    setFormOpen(true)
    setError("")
  }

  function openEdit(cat: Category) {
    setEditId(cat._id)
    setForm({
      name: cat.name,
      description: cat.description ?? "",
      image: cat.image ?? "",
      isActive: cat.isActive,
      priorityOrder: String(cat.priorityOrder ?? 0),
      subCategories: cat.subCategories.length > 0 ? cat.subCategories : [emptySub()],
    })
    setFormOpen(true)
    setError("")
  }

  function updateSub(index: number, field: keyof SubCategory, value: string) {
    const subs = [...form.subCategories]
    subs[index] = { ...subs[index], [field]: value }
    if (field === "name") {
      subs[index].slug = slugify(value)
    }
    setForm({ ...form, subCategories: subs })
  }

  function addSub() {
    setForm({ ...form, subCategories: [...form.subCategories, emptySub()] })
  }

  function removeSub(index: number) {
    const subs = form.subCategories.filter((_, i) => i !== index)
    setForm({ ...form, subCategories: subs.length > 0 ? subs : [emptySub()] })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name) {
      setError("Name is required")
      return
    }
    setSaving(true)
    setError("")

    const payload = {
      ...form,
      priorityOrder: parseInt(form.priorityOrder, 10) || 0,
      subCategories: form.subCategories.filter((s) => s.name.trim()),
    }

    try {
      const url = editId ? `/api/admin/categories/${editId}` : "/api/admin/categories"
      const method = editId ? "PATCH" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        setFormOpen(false)
        fetchCategories()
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

  async function handleDelete(id: string) {
    if (!confirm("Delete this category?")) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" })
      if (res.ok) fetchCategories()
    } catch {
      /* silent */
    } finally {
      setDeleting(null)
    }
  }

  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  /* ── Render ── */

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {categories.length} categor{categories.length !== 1 ? "ies" : "y"}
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

      {/* Category cards */}
      <div className="space-y-2">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border p-4 space-y-2">
              <div className="flex gap-3">
                <div className="size-10 rounded-lg bg-muted" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-1/2 bg-muted rounded" />
                  <div className="h-3 w-1/3 bg-muted rounded" />
                </div>
              </div>
            </div>
          ))
        ) : categories.length === 0 ? (
          <EmptyState icon={Grid3X3} title="No categories yet" compact />
        ) : (
          <AnimatePresence mode="popLayout">
            {categories.map((cat) => {
              const subs = cat.subCategories ?? []
              const expanded = expandedId === cat._id
              return (
                <motion.div
                  key={cat._id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="rounded-xl border border-border bg-surface shadow-sm overflow-hidden"
                >
                  {/* Main row */}
                  <div className="flex items-center gap-3 p-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
                      {cat.image ? (
                        <img src={cat.image} alt="" className="size-full object-cover" />
                      ) : (
                        <ImageIcon className="size-5 text-primary/30" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{cat.name}</p>
                        {!cat.isActive && (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        /{cat.slug} · Order {cat.priorityOrder}
                        {subs.length > 0 && ` · ${subs.length} sub`}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-all"
                      >
                        <Pencil className="size-4 text-muted-foreground" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat._id)}
                        disabled={deleting === cat._id}
                        className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-all disabled:opacity-30"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </button>
                      {subs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(cat._id)}
                          className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-all"
                        >
                          {expanded ? (
                            <ChevronUp className="size-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="size-4 text-muted-foreground" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded sub-categories */}
                  <AnimatePresence>
                    {expanded && subs.length > 0 && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-border px-4 py-3 space-y-2">
                          {subs.map((sub, i) => (
                            <div key={sub._id ?? i} className="flex items-center gap-2.5 pl-2">
                              <div className="size-1.5 rounded-full bg-primary/40" />
                              <span className="text-xs font-medium">{sub.name}</span>
                              <span className="text-[10px] text-muted-foreground">/{sub.slug}</span>
                              {sub.image && (
                                <span className="text-[10px] text-muted-foreground">· img</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>

      {/* ── Full-screen form (desktop modal, mobile full-screen) ── */}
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
              {/* Sticky header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-4">
                <h2 className="text-lg font-bold">
                  {editId ? "Edit Category" : "Add Category"}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-all"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Scrollable form body */}
              <div className="flex-1 overflow-y-auto px-5 py-5">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Name *</label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                      placeholder="Category name"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Description</label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={2}
                      className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                      placeholder="Short description…"
                    />
                  </div>

                  {/* Image URL + Priority Order */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Image URL</label>
                      <input
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                        placeholder="https://…"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Priority Order</label>
                      <input
                        type="number"
                        min="0"
                        value={form.priorityOrder}
                        onChange={(e) => setForm({ ...form, priorityOrder: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                      />
                    </div>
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

                  {/* ── Sub-categories ── */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-muted-foreground">Sub-categories</label>
                      <button
                        type="button"
                        onClick={addSub}
                        className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <Plus className="size-3.5" />
                        Add sub
                      </button>
                    </div>
                    <div className="space-y-2">
                      {form.subCategories.map((sub, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-border bg-surface-secondary p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-medium text-muted-foreground">
                              Sub #{i + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSub(i)}
                              className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded hover:bg-accent text-muted-foreground hover:text-destructive transition-colors"
                            >
                              <X className="size-4" />
                            </button>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              value={sub.name}
                              onChange={(e) => updateSub(i, "name", e.target.value)}
                              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary transition-colors"
                              placeholder="Sub-category name"
                            />
                            <input
                              value={sub.slug}
                              onChange={(e) => updateSub(i, "slug", e.target.value)}
                              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary transition-colors"
                              placeholder="slug"
                            />
                          </div>
                          <input
                            value={sub.image ?? ""}
                            onChange={(e) => updateSub(i, "image", e.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary transition-colors"
                            placeholder="Image URL (optional)"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {error && <ErrorBanner message={error} />}

                  {/* Sticky bottom buttons */}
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
