"use client"

import { useState, useEffect, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Loader2,
  Check,
  ChevronLeft,
  ChevronRight,
  Store,
  UserPlus,
  Building2,
  MapPin,
  FileText,
  ShieldCheck,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const STEPS = ["Personal", "Business", "Categories", "Address", "Review"]

const BUSINESS_TYPES = ["Sole Proprietorship", "Partnership", "LLP", "Private Limited", "Public Limited", "Others"]

interface CategoryOption {
  _id: string
  name: string
  slug: string
}

const formTemplate = {
  fullName: "", email: "", phone: "", password: "",
  businessName: "", gstNumber: "", panNumber: "", businessType: "", category: "", yearsInBusiness: "", website: "",
  selectedCategories: [] as string[],
  addressLine1: "", addressLine2: "", city: "", state: "", country: "India", pincode: "",
  commissionRate: "10",
}

const STATUS_OPTIONS = [
  { value: "approved", label: "Approved (can log in immediately)" },
  { value: "pending", label: "Pending review" },
  { value: "under_review", label: "Under review" },
]

export function CreateRetailerForm() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [createdEmail, setCreatedEmail] = useState("")

  const [availableCategories, setAvailableCategories] = useState<CategoryOption[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)

  const [form, setForm] = useState(formTemplate)
  const [status, setStatus] = useState("approved")

  useEffect(() => {
    if (step === 2 && availableCategories.length === 0) {
      setCategoriesLoading(true)
      fetch("/api/categories")
        .then((res) => (res.ok ? res.json() : []))
        .then((data: CategoryOption[]) => setAvailableCategories(data))
        .catch(() => setAvailableCategories([]))
        .finally(() => setCategoriesLoading(false))
    }
  }, [step, availableCategories.length])

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggleCategory(categoryId: string) {
    setForm((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(categoryId)
        ? prev.selectedCategories.filter((id) => id !== categoryId)
        : [...prev.selectedCategories, categoryId],
    }))
  }

  function validateStep(): string | null {
    if (step === 0) {
      if (!form.fullName) return "Full name is required"
      if (!form.email) return "Email is required"
      if (!form.password) return "Password is required"
      if (form.password.length < 6) return "Password must be at least 6 characters"
    } else if (step === 1) {
      if (!form.businessName) return "Business name is required"
      if (!form.gstNumber) return "GST number is required"
      if (!form.panNumber) return "PAN number is required"
      if (!form.businessType) return "Business type is required"
      if (!form.category) return "Category is required"
    } else if (step === 3) {
      if (!form.addressLine1) return "Address is required"
      if (!form.city) return "City is required"
      if (!form.state) return "State is required"
      if (!form.pincode) return "Pincode is required"
    }
    return null
  }

  function handleNext() {
    const err = validateStep()
    if (err) {
      setError(err)
      return
    }
    setError("")
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  function handleSubmit() {
    setError("")
    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/retailers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            status,
          }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Something went wrong")
          return
        }
        setCreatedEmail(form.email)
        setSuccess(true)
      } catch {
        setError("Network error. Please try again.")
      }
    })
  }

  if (success) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10">
            <Check className="size-7 text-success" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Retailer created!</h2>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{createdEmail}</span> can now{" "}
              {status === "approved" ? "sign in and start using the retailer dashboard" : "complete onboarding after approval"}.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => { setForm(formTemplate); setStep(0); setSuccess(false); setStatus("approved"); }}>
              <UserPlus className="size-4" />
              Create another
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/retailers">Back to retailers</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const stepIcons = [UserPlus, Building2, Store, MapPin, ShieldCheck]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Create Retailer</h1>
          <p className="text-sm text-muted-foreground">
            Create a retailer account on behalf of a seller. They will sign in with the credentials you set.
          </p>
        </div>
      </div>

      {/* Step indicators */}
      <div className="flex items-center justify-between gap-1">
        {STEPS.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-1">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {i < step ? <Check className="size-4" /> : (() => { const Icon = stepIcons[i]; return <Icon className="size-3.5" /> })()}
              </div>
              <span className={cn("text-[10px] font-medium whitespace-nowrap", i === step ? "text-primary" : "text-muted-foreground")}>
                {s}
              </span>
            </div>
            {i < STEPS.length - 1 && <div className={cn("h-0.5 flex-1 mb-4", i < step ? "bg-primary" : "bg-muted")} />}
          </div>
        ))}
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Step 0: Personal */}
      {step === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="John Doe" />
          </div>
          <div className="space-y-2">
            <Label>Email Address *</Label>
            <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="retailer@example.com" />
          </div>
          <div className="space-y-2">
            <Label>Mobile Number</Label>
            <Input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" />
          </div>
          <div className="space-y-2">
            <Label>Password *</Label>
            <Input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Min 6 characters" />
            <p className="text-[11px] text-muted-foreground">Share this password with the retailer so they can sign in.</p>
          </div>
        </div>
      )}

      {/* Step 1: Business */}
      {step === 1 && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="space-y-2">
            <Label>Business Name *</Label>
            <Input value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Your business name" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>GST Number *</Label>
              <Input value={form.gstNumber} onChange={(e) => update("gstNumber", e.target.value)} placeholder="22AAAAA0000A1Z5" />
            </div>
            <div className="space-y-2">
              <Label>PAN Number *</Label>
              <Input value={form.panNumber} onChange={(e) => update("panNumber", e.target.value)} placeholder="ABCDE1234F" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Business Type *</Label>
              <select
                value={form.businessType}
                onChange={(e) => update("businessType", e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="">Select business type</option>
                {BUSINESS_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Primary Category *</Label>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="">Select category</option>
                {availableCategories.map((c) => (
                  <option key={c._id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Years in Business</Label>
              <Input type="number" min="0" value={form.yearsInBusiness} onChange={(e) => update("yearsInBusiness", e.target.value)} placeholder="0" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Website (Optional)</Label>
              <Input value={form.website} onChange={(e) => update("website", e.target.value)} placeholder="https://" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Commission Rate (%)</Label>
            <Input type="number" min="0" max="100" value={form.commissionRate} onChange={(e) => update("commissionRate", e.target.value)} placeholder="10" />
          </div>
          <div className="space-y-2">
            <Label>Account Status</Label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Step 2: Categories */}
      {step === 2 && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <p className="text-xs text-muted-foreground">
            Select the marketplace categories this retailer is approved to sell in.
          </p>
          {categoriesLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : availableCategories.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No categories available</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availableCategories.map((cat) => {
                const isSelected = form.selectedCategories.includes(cat._id)
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => toggleCategory(cat._id)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all active:scale-[0.97] text-left min-h-[44px]",
                      isSelected
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-foreground hover:bg-accent",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/30",
                      )}
                    >
                      {isSelected && <Check className="size-3.5" />}
                    </div>
                    <span className="truncate">{cat.name}</span>
                  </button>
                )
              })}
            </div>
          )}
          {form.selectedCategories.length > 0 && (
            <p className="text-xs text-muted-foreground text-center">
              {form.selectedCategories.length} categor{form.selectedCategories.length === 1 ? "y" : "ies"} selected
            </p>
          )}
        </div>
      )}

      {/* Step 3: Address */}
      {step === 3 && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="space-y-2">
            <Label>Address Line 1 *</Label>
            <Input value={form.addressLine1} onChange={(e) => update("addressLine1", e.target.value)} placeholder="Street address" />
          </div>
          <div className="space-y-2">
            <Label>Address Line 2</Label>
            <Input value={form.addressLine2} onChange={(e) => update("addressLine2", e.target.value)} placeholder="Apt, suite, etc." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City *</Label>
              <Input value={form.city} onChange={(e) => update("city", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>State *</Label>
              <Input value={form.state} onChange={(e) => update("state", e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Country</Label>
              <Input value={form.country} onChange={(e) => update("country", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Pincode *</Label>
              <Input value={form.pincode} onChange={(e) => update("pincode", e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Owner</p>
              <p className="font-medium">{form.fullName || "—"}</p>
              <p className="text-muted-foreground">{form.email || "—"}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Business</p>
              <p className="font-medium">{form.businessName || "—"}</p>
              <p className="text-muted-foreground">{form.businessType}{form.gstNumber ? ` · ${form.gstNumber}` : ""}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Location</p>
              <p className="text-muted-foreground">{[form.addressLine1, form.city, form.state, form.pincode].filter(Boolean).join(", ") || "—"}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Commission</p>
              <p className="font-medium">{form.commissionRate || "10"}%</p>
            </div>
          </div>
          <div className="border-t border-border pt-4 space-y-2">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Approved Categories ({form.selectedCategories.length})</p>
            {form.selectedCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No categories selected — none approved.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {form.selectedCategories.map((id) => {
                  const cat = availableCategories.find((c) => c._id === id)
                  return (
                    <span key={id} className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      {cat?.name ?? id}
                    </span>
                  )
                })}
              </div>
            )}
          </div>
          <div className="rounded-xl bg-muted/50 p-4 text-xs text-muted-foreground space-y-1">
            <p className="flex items-center gap-2 font-medium text-foreground">
              <FileText className="size-4" />
              Account status: {STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status}
            </p>
            <p>
              {status === "approved"
                ? "The retailer will be able to sign in immediately with the credentials set above and use the full retailer dashboard."
                : "The retailer account will be created in a pending state until you approve it from the retailers list."}
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3">
        {step > 0 && (
          <Button variant="outline" onClick={() => { setError(""); setStep((s) => s - 1) }} className="flex-1 h-11">
            <ChevronLeft className="size-4" />
            Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button onClick={handleNext} className="flex-1 h-11">
            Next
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isPending} className="flex-1 h-11">
            {isPending && <Loader2 className="size-4 animate-spin" />}
            Create Retailer
          </Button>
        )}
      </div>
    </div>
  )
}
