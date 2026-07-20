"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Plus,
  ChevronDown,
  ChevronUp,
  Image,
  Truck,
  Search,
  Settings2,
  DollarSign,
  Package,
  Tag,
  BarChart3,
  GripVertical,
} from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { ErrorBanner } from "@/components/ui/error-banner"

interface RetailerProductFormProps {
  productId?: string
  onClose?: () => void
  onSaved?: (product: any) => void
}

interface CategoryItem {
  _id: string
  category: { _id: string; name: string; slug: string } | null
  status: string
}

interface SubCategoryItem {
  _id: string
  name: string
  slug: string
}

interface VariantRow {
  id: string
  name: string
  value: string
  price: string
  stock: string
  sku: string
}

interface FormData {
  name: string
  description: string
  shortDescription: string
  brand: string
  category: string
  subCategory: string
  tags: string[]
  comparePrice: string
  price: string
  costPrice: string
  discount: string
  tax: string
  commission: string
  sku: string
  barcode: string
  stock: string
  lowStockThreshold: string
  weight: string
  length: string
  width: string
  height: string
  imageUrls: string
  images: string[]
  variants: VariantRow[]
  deliveryTime: string
  shippingCost: string
  codAvailable: boolean
  seoTitle: string
  seoDescription: string
  seoKeywords: string[]
}

const emptyForm: FormData = {
  name: "",
  description: "",
  shortDescription: "",
  brand: "",
  category: "",
  subCategory: "",
  tags: [],
  comparePrice: "",
  price: "",
  costPrice: "",
  discount: "",
  tax: "",
  commission: "",
  sku: "",
  barcode: "",
  stock: "0",
  lowStockThreshold: "10",
  weight: "",
  length: "",
  width: "",
  height: "",
  imageUrls: "",
  images: [],
  variants: [],
  deliveryTime: "",
  shippingCost: "0",
  codAvailable: true,
  seoTitle: "",
  seoDescription: "",
  seoKeywords: [],
}

const VARIANT_OPTIONS = ["Size", "Color", "Storage", "Material", "Weight"]

const SECTIONS = [
  { key: "basic", label: "Basic Information", icon: Tag },
  { key: "pricing", label: "Pricing", icon: DollarSign },
  { key: "inventory", label: "Inventory", icon: Package },
  { key: "media", label: "Media", icon: Image },
  { key: "variants", label: "Variants", icon: GripVertical },
  { key: "shipping", label: "Shipping", icon: Truck },
  { key: "seo", label: "SEO", icon: BarChart3 },
] as const

let variantIdCounter = 0
function newVariantId() {
  return `v-${++variantIdCounter}`
}

export function RetailerProductForm({ productId, onClose, onSaved }: RetailerProductFormProps) {
  const router = useRouter()
  const isEditing = !!productId

  const handleClose = useCallback(() => {
    if (onClose) onClose()
    else router.back()
  }, [onClose, router])

  const handleSaved = useCallback((product: any) => {
    if (onSaved) onSaved(product)
    else router.push("/retailer/products")
  }, [onSaved, router])

  const [form, setForm] = useState<FormData>(emptyForm)
  const [activeSection, setActiveSection] = useState("basic")
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(isEditing)
  const [error, setError] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [tagInput, setTagInput] = useState("")
  const [keywordInput, setKeywordInput] = useState("")

  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [subCategories, setSubCategories] = useState<SubCategoryItem[]>([])
  const [categorySlugMap, setCategorySlugMap] = useState<Record<string, string>>({})
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("")

  // Fetch approved retailer categories
  useEffect(() => {
    fetch("/api/retailer/categories")
      .then((r) => r.json())
      .then((data) => {
        const arr: CategoryItem[] = Array.isArray(data) ? data : []
        setCategories(arr)
        const slugMap: Record<string, string> = {}
        for (const c of arr) {
          if (c.category) {
            slugMap[c.category._id] = c.category.slug
          }
        }
        setCategorySlugMap(slugMap)
      })
      .catch(() => {})
  }, [])

  // Fetch subcategories when category changes
  useEffect(() => {
    if (!selectedCategorySlug) {
      setSubCategories([])
      return
    }
    fetch(`/api/categories?parent=${selectedCategorySlug}`)
      .then((r) => r.json())
      .then((data) => {
        const arr: SubCategoryItem[] = Array.isArray(data) ? data : []
        setSubCategories(arr)
      })
      .catch(() => setSubCategories([]))
  }, [selectedCategorySlug])

  // Load product data when editing
  useEffect(() => {
    if (!productId) return
    setLoading(true)
    setError("")
    fetch(`/api/retailer/products/${productId}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load product")
        return r.json()
      })
      .then((p) => {
        setForm({
          name: p.name ?? "",
          description: p.description ?? "",
          shortDescription: p.shortDescription ?? "",
          brand: p.brand ?? "",
          category: p.category?._id ?? "",
          subCategory: p.subCategory?._id ?? "",
          tags: p.tags ?? [],
          comparePrice: p.comparePrice ? String(p.comparePrice) : "",
          price: p.price ? String(p.price) : "",
          costPrice: p.costPrice ? String(p.costPrice) : "",
          discount: p.discount ? String(p.discount) : "",
          tax: p.tax ? String(p.tax) : "",
          commission: p.commission ? String(p.commission) : "",
          sku: p.sku ?? "",
          barcode: p.barcode ?? "",
          stock: String(p.stock ?? "0"),
          lowStockThreshold: String(p.lowStockThreshold ?? "10"),
          weight: p.weight ? String(p.weight) : "",
          length: p.dimensions?.length ? String(p.dimensions.length) : "",
          width: p.dimensions?.width ? String(p.dimensions.width) : "",
          height: p.dimensions?.height ? String(p.dimensions.height) : "",
          imageUrls: (p.images ?? []).join(", "),
          images: p.images ?? [],
          variants: (p.variants ?? []).map((v: any) => ({
            id: newVariantId(),
            name: v.name ?? "",
            value: v.value ?? "",
            price: v.price !== undefined ? String(v.price) : "",
            stock: v.stock !== undefined ? String(v.stock) : "",
            sku: v.sku ?? "",
          })),
          deliveryTime: p.deliveryTime ?? "",
          shippingCost: p.shippingCost !== undefined ? String(p.shippingCost) : "0",
          codAvailable: p.codAvailable ?? true,
          seoTitle: p.seoTitle ?? "",
          seoDescription: p.seoDescription ?? "",
          seoKeywords: p.seoKeywords ?? [],
        })
        // Pre-set selected category slug for subcategory loading
        if (p.category?._id) {
          const slug = p.category.slug || ""
          setSelectedCategorySlug(slug)
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [productId])

  // Update selected category slug when category changes
  useEffect(() => {
    const slug = form.category ? (categorySlugMap[form.category] ?? "") : ""
    setSelectedCategorySlug(slug)
  }, [form.category, categorySlugMap])

  // Auto-calculate discount
  useEffect(() => {
    const mrp = parseFloat(form.comparePrice)
    const selling = parseFloat(form.price)
    if (mrp > 0 && selling > 0 && selling < mrp) {
      const d = Math.round(((mrp - selling) / mrp) * 100)
      setForm((prev) => ({ ...prev, discount: String(d) }))
    } else if (selling >= mrp && mrp > 0) {
      setForm((prev) => ({ ...prev, discount: "0" }))
    }
  }, [form.comparePrice, form.price])

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function addTag() {
    const t = tagInput.trim().toLowerCase()
    if (t && !form.tags.includes(t)) {
      setField("tags", [...form.tags, t])
      setTagInput("")
    }
  }

  function removeTag(tag: string) {
    setField("tags", form.tags.filter((t) => t !== tag))
  }

  function addKeyword() {
    const k = keywordInput.trim().toLowerCase()
    if (k && !form.seoKeywords.includes(k)) {
      setField("seoKeywords", [...form.seoKeywords, k])
      setKeywordInput("")
    }
  }

  function removeKeyword(keyword: string) {
    setField("seoKeywords", form.seoKeywords.filter((k) => k !== keyword))
  }

  function addVariant() {
    setField("variants", [
      ...form.variants,
      { id: newVariantId(), name: "", value: "", price: "", stock: "", sku: "" },
    ])
  }

  function updateVariant(id: string, key: keyof VariantRow, value: string) {
    setField("variants", form.variants.map((v) => (v.id === id ? { ...v, [key]: value } : v)))
  }

  function removeVariant(id: string) {
    setField("variants", form.variants.filter((v) => v.id !== id))
  }

  function addImageUrls() {
    const urls = form.imageUrls
      .split(",")
      .map((u) => u.trim())
      .filter((u) => u.length > 0)
    if (urls.length === 0) return
    const existing = new Set(form.images)
    const newUrls = urls.filter((u) => !existing.has(u))
    if (newUrls.length > 0) {
      setField("images", [...form.images, ...newUrls])
      setField("imageUrls", "")
    }
  }

  function removeImage(url: string) {
    setField("images", form.images.filter((i) => i !== url))
  }

  function slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim()
      .replace(/^-|-$/g, "")
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = "Product name is required"
    if (!form.category) errs.category = "Category is required"
    if (!form.price || parseFloat(form.price) <= 0) errs.price = "Selling price must be greater than 0"
    if (parseFloat(form.stock) < 0) errs.stock = "Stock cannot be negative"
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(visibility: "draft" | "pending" = "pending") {
    if (!validate()) return
    setSaving(true)
    setError("")

    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      description: form.description,
      shortDescription: form.shortDescription,
      brand: form.brand,
      category: form.category || null,
      subCategory: form.subCategory || null,
      tags: form.tags,
      comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : null,
      price: parseFloat(form.price),
      costPrice: form.costPrice ? parseFloat(form.costPrice) : null,
      discount: form.discount ? parseInt(form.discount, 10) : 0,
      tax: form.tax ? parseFloat(form.tax) : 0,
      commission: form.commission ? parseFloat(form.commission) : 0,
      sku: form.sku,
      barcode: form.barcode,
      stock: parseInt(form.stock || "0", 10),
      lowStockThreshold: parseInt(form.lowStockThreshold || "10", 10),
      weight: form.weight ? parseFloat(form.weight) : null,
      dimensions: {
        length: form.length ? parseFloat(form.length) : null,
        width: form.width ? parseFloat(form.width) : null,
        height: form.height ? parseFloat(form.height) : null,
      },
      images: form.images,
      variants: form.variants
        .filter((v) => v.name && v.value)
        .map((v) => ({
          name: v.name,
          value: v.value,
          price: v.price ? parseFloat(v.price) : undefined,
          stock: v.stock ? parseInt(v.stock, 10) : undefined,
          sku: v.sku || undefined,
        })),
      deliveryTime: form.deliveryTime,
      shippingCost: form.shippingCost ? parseFloat(form.shippingCost) : 0,
      codAvailable: form.codAvailable,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      seoKeywords: form.seoKeywords,
    }

    if (visibility === "draft") {
      payload.isActive = false
    }

    try {
      const url = isEditing ? `/api/retailer/products/${productId}` : "/api/retailer/products"
      const method = isEditing ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to save product")
      }
      const data = await res.json()
          handleSaved(data.product || data)
    } catch (err: any) {
      setError(err.message || "Failed to save product")
    } finally {
      setSaving(false)
    }
  }

  // Computed display values
  const mrp = parseFloat(form.comparePrice) || 0
  const sellingPrice = parseFloat(form.price) || 0
  const commissionPct = parseFloat(form.commission) || 0
  const taxPct = parseFloat(form.tax) || 0
  const commissionAmt = sellingPrice * (commissionPct / 100)
  const taxAmt = sellingPrice * (taxPct / 100)
  const netEarnings = sellingPrice - commissionAmt - taxAmt

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-6 w-32 bg-muted rounded" />
          <div className="size-8 rounded-lg bg-muted" />
        </div>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-border p-4">
            <div className="h-5 w-24 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">{isEditing ? "Edit Product" : "Create Product"}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isEditing ? "Update your product details" : "Fill in the details to add a new product"}
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="flex size-8 items-center justify-center rounded-lg hover:bg-accent text-muted-foreground active:scale-90 transition-all"
        >
          <X className="size-4" />
        </button>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {/* Form sections */}
      <div className="space-y-4">
        {SECTIONS.map(({ key, label, icon: Icon }) => (
          <Section
            key={key}
            title={label}
            icon={<Icon className="size-4" />}
            isOpen={activeSection === key}
            onToggle={() => setActiveSection(activeSection === key ? "" : key)}
          >
            {key === "basic" && (
              <BasicInfoSection
                form={form}
                setField={setField}
                errors={errors}
                categories={categories}
                subCategories={subCategories}
                tagInput={tagInput}
                onTagInputChange={setTagInput}
                onAddTag={addTag}
                onRemoveTag={removeTag}
              />
            )}
            {key === "pricing" && (
              <PricingSection
                form={form}
                setField={setField}
                errors={errors}
                mrp={mrp}
                sellingPrice={sellingPrice}
                commissionAmt={commissionAmt}
                taxAmt={taxAmt}
                netEarnings={netEarnings}
              />
            )}
            {key === "inventory" && (
              <InventorySection
                form={form}
                setField={setField}
                errors={errors}
              />
            )}
            {key === "media" && (
              <MediaSection
                imageUrls={form.imageUrls}
                images={form.images}
                onImageUrlsChange={(v) => setField("imageUrls", v)}
                onAddImages={addImageUrls}
                onRemoveImage={removeImage}
              />
            )}
            {key === "variants" && (
              <VariantsSection
                variants={form.variants}
                onUpdate={updateVariant}
                onRemove={removeVariant}
                onAdd={addVariant}
              />
            )}
            {key === "shipping" && (
              <ShippingSection
                form={form}
                setField={setField}
              />
            )}
            {key === "seo" && (
              <SeoSection
                form={form}
                setField={setField}
                keywordInput={keywordInput}
                onKeywordInputChange={setKeywordInput}
                onAddKeyword={addKeyword}
                onRemoveKeyword={removeKeyword}
              />
            )}
          </Section>
        ))}
      </div>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
        <button
          type="button"
          onClick={handleClose}
          className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium hover:bg-accent transition-colors order-3 sm:order-1"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => handleSubmit("draft")}
          disabled={saving}
          className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium hover:bg-accent transition-colors order-2 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save as Draft"}
        </button>
        <button
          type="button"
          onClick={() => handleSubmit("pending")}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.97] transition-transform order-1 sm:order-3 disabled:opacity-50"
        >
          {saving ? "Saving..." : isEditing ? "Update Product" : "Save & Submit for Approval"}
        </button>
      </div>
    </div>
  )
}

/* ── Section accordion wrapper ── */

function Section({
  title,
  icon,
  isOpen,
  onToggle,
  children,
}: {
  title: string
  icon: React.ReactNode
  isOpen: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-background overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold hover:bg-muted/30 transition-colors"
      >
        <span className="flex items-center gap-2">
          {icon}
          {title}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="size-4 text-muted-foreground" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Form field wrapper ── */

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  )
}

/* ── Section 1: Basic Information ── */

function BasicInfoSection({
  form,
  setField,
  errors,
  categories,
  subCategories,
  tagInput,
  onTagInputChange,
  onAddTag,
  onRemoveTag,
}: {
  form: FormData
  setField: (k: keyof FormData, v: any) => void
  errors: Record<string, string>
  categories: CategoryItem[]
  subCategories: SubCategoryItem[]
  tagInput: string
  onTagInputChange: (v: string) => void
  onAddTag: () => void
  onRemoveTag: (t: string) => void
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Product Name" required error={errors.name}>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="e.g. Organic Honey"
          />
        </Field>
        <Field label="Brand">
          <input
            type="text"
            value={form.brand}
            onChange={(e) => setField("brand", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Brand name"
          />
        </Field>
      </div>

      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          rows={3}
          maxLength={2000}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          placeholder="Full product description..."
        />
        <p className="text-[11px] text-muted-foreground text-right">{form.description.length}/2000</p>
      </Field>

      <Field label="Short Description">
        <textarea
          value={form.shortDescription}
          onChange={(e) => setField("shortDescription", e.target.value)}
          rows={2}
          maxLength={500}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          placeholder="Brief description for listings..."
        />
        <p className="text-[11px] text-muted-foreground text-right">{form.shortDescription.length}/500</p>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" required error={errors.category}>
          <select
            value={form.category}
            onChange={(e) => {
              setField("category", e.target.value)
              setField("subCategory", "")
            }}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
          >
            <option value="">Select category</option>
            {categories
              .filter((c) => c.status === "approved" && c.category)
              .map((c) => (
                <option key={c._id} value={c.category!._id}>
                  {c.category!.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Sub Category">
          <select
            value={form.subCategory}
            onChange={(e) => setField("subCategory", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
            disabled={subCategories.length === 0}
          >
            <option value="">Select sub category</option>
            {subCategories.map((sc) => (
              <option key={sc._id} value={sc._id}>
                {sc.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Tags">
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => onTagInputChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAddTag())}
            className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Add a tag..."
          />
          <button
            type="button"
            onClick={onAddTag}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm font-medium hover:bg-accent active:scale-[0.97] transition-all"
          >
            <Plus className="size-4" />
          </button>
        </div>
        {form.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {form.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
              >
                {tag}
                <button type="button" onClick={() => onRemoveTag(tag)} className="hover:text-destructive transition-colors">
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </Field>
    </>
  )
}

/* ── Section 2: Pricing ── */

function PricingSection({
  form,
  setField,
  errors,
  mrp,
  sellingPrice,
  commissionAmt,
  taxAmt,
  netEarnings,
}: {
  form: FormData
  setField: (k: keyof FormData, v: any) => void
  errors: Record<string, string>
  mrp: number
  sellingPrice: number
  commissionAmt: number
  taxAmt: number
  netEarnings: number
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="MRP / Compare Price">
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.comparePrice}
            onChange={(e) => setField("comparePrice", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="0.00"
          />
        </Field>
        <Field label="Selling Price" required error={errors.price}>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => setField("price", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="0.00"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Cost Price">
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.costPrice}
            onChange={(e) => setField("costPrice", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="0.00"
          />
        </Field>
        <Field label="Discount %">
          <input
            type="text"
            readOnly
            value={form.discount ? `${form.discount}%` : "Auto-calculated"}
            className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground outline-none cursor-default"
          />
        </Field>
        <Field label="Tax %">
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={form.tax}
            onChange={(e) => setField("tax", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="0"
          />
        </Field>
      </div>

      <Field label="Commission %">
        <input
          type="number"
          min="0"
          max="100"
          step="0.1"
          value={form.commission}
          onChange={(e) => setField("commission", e.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="0"
        />
      </Field>

      {/* Live calculation display */}
      {sellingPrice > 0 && (
        <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pricing Breakdown</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">MRP</span>
              <span>{mrp > 0 ? formatCurrency(mrp) : "—"}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Selling Price</span>
              <span>{formatCurrency(sellingPrice)}</span>
            </div>
            {form.discount && parseInt(form.discount) > 0 && (
              <div className="flex justify-between text-green-600 dark:text-green-400">
                <span>Discount</span>
                <span>-{form.discount}%</span>
              </div>
            )}
            <div className="border-t border-border pt-1.5 space-y-1.5">
              <div className="flex justify-between text-muted-foreground">
                <span>Commission ({parseFloat(form.commission) || 0}%)</span>
                <span>-{formatCurrency(commissionAmt)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax ({parseFloat(form.tax) || 0}%)</span>
                <span>-{formatCurrency(taxAmt)}</span>
              </div>
            </div>
            <div className="flex justify-between font-bold text-primary border-t border-border pt-1.5">
              <span>Net Earnings</span>
              <span>{formatCurrency(Math.max(0, netEarnings))}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/* ── Section 3: Inventory ── */

function InventorySection({
  form,
  setField,
  errors,
}: {
  form: FormData
  setField: (k: keyof FormData, v: any) => void
  errors: Record<string, string>
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SKU">
          <input
            type="text"
            value={form.sku}
            onChange={(e) => setField("sku", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="SKU-001"
          />
        </Field>
        <Field label="Barcode">
          <input
            type="text"
            value={form.barcode}
            onChange={(e) => setField("barcode", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="UPC / EAN"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quantity / Stock" error={errors.stock}>
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => setField("stock", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
        </Field>
        <Field label="Low Stock Threshold">
          <input
            type="number"
            min="0"
            value={form.lowStockThreshold}
            onChange={(e) => setField("lowStockThreshold", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Weight (kg)">
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.weight}
            onChange={(e) => setField("weight", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="0.00"
          />
        </Field>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">Dimensions (cm)</label>
        <div className="grid grid-cols-3 gap-3">
          <input
            type="number"
            min="0"
            step="0.1"
            value={form.length}
            onChange={(e) => setField("length", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Length"
          />
          <input
            type="number"
            min="0"
            step="0.1"
            value={form.width}
            onChange={(e) => setField("width", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Width"
          />
          <input
            type="number"
            min="0"
            step="0.1"
            value={form.height}
            onChange={(e) => setField("height", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Height"
          />
        </div>
      </div>
    </>
  )
}

/* ── Section 4: Media ── */

function MediaSection({
  imageUrls,
  images,
  onImageUrlsChange,
  onAddImages,
  onRemoveImage,
}: {
  imageUrls: string
  images: string[]
  onImageUrlsChange: (v: string) => void
  onAddImages: () => void
  onRemoveImage: (url: string) => void
}) {
  return (
    <>
      <Field label="Image URLs">
        <div className="flex gap-2">
          <input
            type="text"
            value={imageUrls}
            onChange={(e) => onImageUrlsChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAddImages())}
            className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Paste image URLs (comma-separated)..."
          />
          <button
            type="button"
            onClick={onAddImages}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm font-medium hover:bg-accent active:scale-[0.97] transition-all"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </Field>

      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((url, i) => (
            <div key={i} className="group relative size-20 rounded-lg border border-border overflow-hidden bg-muted">
              <img
                src={url}
                alt={`Product image ${i + 1}`}
                className="size-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = ""
                  ;(e.target as HTMLImageElement).classList.add("hidden")
                }}
              />
              <button
                type="button"
                onClick={() => onRemoveImage(url)}
                className="absolute top-0.5 right-0.5 flex size-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border py-8 text-center">
          <Image className="size-8 text-muted-foreground/50 mb-2" />
          <p className="text-xs text-muted-foreground">No images added yet</p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5">Add Cloudinary URLs above</p>
        </div>
      )}
    </>
  )
}

/* ── Section 5: Variants ── */

function VariantsSection({
  variants,
  onUpdate,
  onRemove,
  onAdd,
}: {
  variants: VariantRow[]
  onUpdate: (id: string, key: keyof VariantRow, value: string) => void
  onRemove: (id: string) => void
  onAdd: () => void
}) {
  return (
    <div className="space-y-3">
      {variants.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-4">
          No variants yet. Add size, color, or other options.
        </p>
      )}
      {variants.map((v) => (
        <div key={v.id} className="rounded-lg border border-border bg-muted/20 p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-muted-foreground uppercase">Variant</span>
            <button
              type="button"
              onClick={() => onRemove(v.id)}
              className="flex size-6 items-center justify-center rounded hover:bg-accent text-muted-foreground hover:text-destructive transition-colors"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-6">
            <select
              value={v.name}
              onChange={(e) => onUpdate(v.id, "name", e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20 appearance-none sm:col-span-1"
            >
              <option value="">Type</option>
              {VARIANT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <input
              type="text"
              value={v.value}
              onChange={(e) => onUpdate(v.id, "value", e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20 sm:col-span-1"
              placeholder="Value"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              value={v.price}
              onChange={(e) => onUpdate(v.id, "price", e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20 sm:col-span-1"
              placeholder="Price"
            />
            <input
              type="number"
              min="0"
              value={v.stock}
              onChange={(e) => onUpdate(v.id, "stock", e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20 sm:col-span-1"
              placeholder="Stock"
            />
            <input
              type="text"
              value={v.sku}
              onChange={(e) => onUpdate(v.id, "sku", e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20 sm:col-span-2"
              placeholder="SKU (optional)"
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:border-primary/30 active:scale-[0.99] transition-all"
      >
        <Plus className="size-4" />
        Add Variant
      </button>
    </div>
  )
}

/* ── Section 6: Shipping ── */

function ShippingSection({
  form,
  setField,
}: {
  form: FormData
  setField: (k: keyof FormData, v: any) => void
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Delivery Time">
          <input
            type="text"
            value={form.deliveryTime}
            onChange={(e) => setField("deliveryTime", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="e.g. 2-3 days"
          />
        </Field>
        <Field label="Shipping Cost">
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.shippingCost}
            onChange={(e) => setField("shippingCost", e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="0 = Free shipping"
          />
          {parseFloat(form.shippingCost) === 0 && (
            <p className="text-[11px] text-green-600 dark:text-green-400">Free shipping</p>
          )}
        </Field>
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <div className="relative">
          <input
            type="checkbox"
            checked={form.codAvailable}
            onChange={(e) => setField("codAvailable", e.target.checked)}
            className="sr-only"
          />
          <div
            className={cn(
              "h-5 w-9 rounded-full transition-colors",
              form.codAvailable ? "bg-primary" : "bg-muted-foreground/30",
            )}
          >
            <div
              className={cn(
                "size-4 rounded-full bg-white shadow-sm transition-transform",
                form.codAvailable ? "translate-x-[18px]" : "translate-x-0.5",
              )}
            />
          </div>
        </div>
        <span className="text-sm font-medium">Cash on Delivery Available</span>
      </label>
    </>
  )
}

/* ── Section 7: SEO ── */

function SeoSection({
  form,
  setField,
  keywordInput,
  onKeywordInputChange,
  onAddKeyword,
  onRemoveKeyword,
}: {
  form: FormData
  setField: (k: keyof FormData, v: any) => void
  keywordInput: string
  onKeywordInputChange: (v: string) => void
  onAddKeyword: () => void
  onRemoveKeyword: (k: string) => void
}) {
  return (
    <>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Meta Title</label>
          <span className="text-[10px] text-muted-foreground">{form.seoTitle.length} chars</span>
        </div>
        <input
          type="text"
          value={form.seoTitle}
          onChange={(e) => setField("seoTitle", e.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="SEO title"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Meta Description</label>
          <span className="text-[10px] text-muted-foreground">{form.seoDescription.length} chars</span>
        </div>
        <textarea
          value={form.seoDescription}
          onChange={(e) => setField("seoDescription", e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          placeholder="SEO description"
        />
      </div>

      <Field label="Keywords">
        <div className="flex gap-2">
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => onKeywordInputChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAddKeyword())}
            className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Add a keyword..."
          />
          <button
            type="button"
            onClick={onAddKeyword}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm font-medium hover:bg-accent active:scale-[0.97] transition-all"
          >
            <Plus className="size-4" />
          </button>
        </div>
        {form.seoKeywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {form.seoKeywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
              >
                {kw}
                <button type="button" onClick={() => onRemoveKeyword(kw)} className="hover:text-destructive transition-colors">
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </Field>
    </>
  )
}
