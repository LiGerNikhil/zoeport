"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus } from "lucide-react"
import { ErrorBanner } from "@/components/ui/error-banner"
import { ImageUploader } from "./image-uploader"

interface Category {
  _id: string
  name: string
}

interface ProductFormData {
  name: string
  description: string
  unit: string
  category: string
  images: string[]
  price: string
  comparePrice: string
  sku: string
  stock: string
  isActive: boolean
  isFeatured: boolean
  tags: string[]
}

const emptyForm: ProductFormData = {
  name: "",
  description: "",
  unit: "piece",
  category: "",
  images: [],
  price: "",
  comparePrice: "",
  sku: "",
  stock: "0",
  isActive: true,
  isFeatured: false,
  tags: [],
}

interface ProductFormProps {
  editId?: string
  onClose: () => void
  onSaved: () => void
}

export function ProductForm({ editId, onClose, onSaved }: ProductFormProps) {
  const [form, setForm] = useState<ProductFormData>(emptyForm)
  const [categories, setCategories] = useState<Category[]>([])
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(!!editId)
  const [error, setError] = useState("")
  const [tagInput, setTagInput] = useState("")

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!editId) return
    setLoading(true)
    fetch(`/api/admin/products/${editId}`)
      .then((r) => r.json())
      .then((p) => {
        setForm({
          name: p.name ?? "",
          description: p.description ?? "",
          unit: p.unit ?? "piece",
          category: p.category?._id ?? "",
          images: p.images ?? [],
          price: String(p.price ?? ""),
          comparePrice: p.comparePrice ? String(p.comparePrice) : "",
          sku: p.sku ?? "",
          stock: String(p.stock ?? "0"),
          isActive: p.isActive ?? true,
          isFeatured: p.isFeatured ?? false,
          tags: p.tags ?? [],
        })
      })
      .catch(() => setError("Failed to load product"))
      .finally(() => setLoading(false))
  }, [editId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.price) {
      setError("Name and price are required")
      return
    }
    setSaving(true)
    setError("")

    const payload = {
      ...form,
      price: parseFloat(form.price),
      comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : null,
      stock: parseInt(form.stock, 10) || 0,
      category: form.category || null,
    }

    try {
      const url = editId ? `/api/admin/products/${editId}` : "/api/admin/products"
      const method = editId ? "PATCH" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        onSaved()
        onClose()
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

  function addTag() {
    const t = tagInput.trim().toLowerCase()
    if (t && !form.tags.includes(t)) {
      setForm({ ...form, tags: [...form.tags, t] })
      setTagInput("")
    }
  }

  function removeTag(tag: string) {
    setForm({ ...form, tags: form.tags.filter((t) => t !== tag) })
  }

  function set<K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-1/3 bg-muted rounded" />
        <div className="h-10 bg-muted rounded" />
        <div className="h-10 bg-muted rounded" />
        <div className="h-24 bg-muted rounded" />
        <div className="h-10 bg-muted rounded" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{editId ? "Edit Product" : "Add Product"}</h2>
        <button
          type="button"
          onClick={onClose}
          className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-all"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Name + SKU */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Name *</label>
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            placeholder="Product name"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">SKU</label>
          <input
            value={form.sku}
            onChange={(e) => set("sku", e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            placeholder="SKU-001"
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          rows={3}
          className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
          placeholder="Product description…"
        />
      </div>

      {/* Price row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Price *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => set("price", e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            placeholder="0.00"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Compare Price</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.comparePrice}
            onChange={(e) => set("comparePrice", e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            placeholder="0.00"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Stock</label>
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => set("stock", e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Unit + Category */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Unit</label>
          <input
            value={form.unit}
            onChange={(e) => set("unit", e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            placeholder="piece, kg, lb, etc."
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Category</label>
          <select
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors appearance-none"
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => set("isActive", e.target.checked)}
            className="size-4 accent-primary rounded"
          />
          Active
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => set("isFeatured", e.target.checked)}
            className="size-4 accent-primary rounded"
          />
          Featured
        </label>
      </div>

      {/* Images */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Images</label>
        <ImageUploader images={form.images} onChange={(imgs) => set("images", imgs)} />
      </div>

      {/* Tags */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Tags</label>
        <div className="flex gap-2">
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
            className="flex-1 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            placeholder="Add a tag…"
          />
          <button
            type="button"
            onClick={addTag}
            className="rounded-lg border border-border px-3.5 py-2.5 text-sm font-medium hover:bg-accent active:scale-[0.97] transition-all"
          >
            <Plus className="size-4" />
          </button>
        </div>
        {form.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {form.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-surface-secondary px-2.5 py-1 text-xs font-medium"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-accent active:scale-[0.98] transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {saving ? "Saving…" : editId ? "Update" : "Create"}
        </button>
      </div>
    </form>
  )
}
