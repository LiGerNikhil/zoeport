"use client"

import { useState, useEffect, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2, Check, ChevronLeft, ChevronRight, Grid3X3 } from "lucide-react"
import { cn } from "@/lib/utils"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const STEPS = ["Personal", "Business", "Categories", "Address", "Documents", "Agreement"]

const BUSINESS_TYPES = ["Sole Proprietorship", "Partnership", "LLP", "Private Limited", "Public Limited", "Others"]
const CATEGORIES = ["Electronics", "Fashion", "Groceries", "Home & Kitchen", "Beauty", "Sports", "Books", "Automotive", "Health", "Others"]

interface CategoryOption {
  _id: string
  name: string
  slug: string
  image?: string
}

export function BecomeRetailerClient() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const [availableCategories, setAvailableCategories] = useState<CategoryOption[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)

  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", password: "", confirmPassword: "",
    businessName: "", gstNumber: "", panNumber: "", businessType: "", category: "", yearsInBusiness: "", website: "",
    selectedCategories: [] as string[],
    addressLine1: "", addressLine2: "", city: "", state: "", country: "India", pincode: "",
    documents: { gstCertificate: "", panCard: "", aadhaarCard: "", shopLicense: "", cancelledCheque: "", profilePhoto: "" },
    agreeTerms: false, agreeMarketplace: false, agreePrivacy: false,
  })

  useEffect(() => {
    if (step === 2 && availableCategories.length === 0) {
      setCategoriesLoading(true)
      fetch("/api/categories")
        .then((res) => res.ok ? res.json() : [])
        .then((data: CategoryOption[]) => setAvailableCategories(data))
        .catch(() => setAvailableCategories([]))
        .finally(() => setCategoriesLoading(false))
    }
  }, [step, availableCategories.length])

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function updateDoc(field: string, value: string) {
    setForm((prev) => ({ ...prev, documents: { ...prev.documents, [field]: value } }))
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
      if (form.password !== form.confirmPassword) return "Passwords do not match"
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
    if (err) { setError(err); return }
    setError("")
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  function handleSubmit() {
    if (!form.agreeTerms || !form.agreeMarketplace || !form.agreePrivacy) {
      setError("Please agree to all terms and conditions")
      return
    }
    setError("")
    startTransition(async () => {
      try {
        const res = await fetch("/api/retailers/apply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: form.fullName,
            email: form.email,
            password: form.password,
            phone: form.phone,
            businessName: form.businessName,
            gstNumber: form.gstNumber,
            panNumber: form.panNumber,
            businessType: form.businessType,
            category: form.category,
            yearsInBusiness: form.yearsInBusiness,
            website: form.website,
            selectedCategories: form.selectedCategories,
            addressLine1: form.addressLine1,
            addressLine2: form.addressLine2,
            city: form.city,
            state: form.state,
            country: form.country,
            pincode: form.pincode,
            documents: form.documents,
          }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Something went wrong")
          return
        }
        setSuccess(true)
      } catch {
        setError("Network error. Please try again.")
      }
    })
  }

  if (success) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm text-center space-y-6">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10">
            <Check className="size-8 text-success" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Application Submitted!</h1>
            <p className="text-sm text-muted-foreground">
              Thank you for applying to become a Zoeport Retailer. We will review your application and get back to you within 2-3 business days.
            </p>
          </div>
          <Link href="/" className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col px-5 py-8">
      <div className="mx-auto w-full max-w-lg">
        {/* Header */}
        <div className="mb-6 text-center space-y-2">
          <h1 className="text-2xl font-bold">Become a Retailer</h1>
          <p className="text-sm text-muted-foreground">Join Zoeport marketplace and reach millions of customers</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn(
                "flex size-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                i < step ? "bg-primary text-primary-foreground" : i === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
              )}>
                {i < step ? <Check className="size-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn("h-0.5 w-6", i < step ? "bg-primary" : "bg-muted")} />
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-xs font-medium text-muted-foreground mb-6">Step {step + 1}: {STEPS[step]}</p>

        {error && <ErrorBanner message={error} />}

        {/* Step 0: Personal */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="John Doe" required />
            </div>
            <div className="space-y-2">
              <Label>Email Address *</Label>
              <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="space-y-2">
              <Label>Mobile Number</Label>
              <Input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Password *</Label>
                <Input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Min 6 characters" required />
              </div>
              <div className="space-y-2">
                <Label>Confirm Password *</Label>
                <Input type="password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} placeholder="Re-enter" required />
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Business */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Business Name *</Label>
              <Input value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Your business name" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>GST Number *</Label>
                <Input value={form.gstNumber} onChange={(e) => update("gstNumber", e.target.value)} placeholder="22AAAAA0000A1Z5" required />
              </div>
              <div className="space-y-2">
                <Label>PAN Number *</Label>
                <Input value={form.panNumber} onChange={(e) => update("panNumber", e.target.value)} placeholder="ABCDE1234F" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Business Type *</Label>
              <select
                value={form.businessType}
                onChange={(e) => update("businessType", e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
              >
                <option value="">Select business type</option>
                {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Years in Business</Label>
                <Input type="number" min="0" value={form.yearsInBusiness} onChange={(e) => update("yearsInBusiness", e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Website (Optional)</Label>
                <Input value={form.website} onChange={(e) => update("website", e.target.value)} placeholder="https://" />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Categories (marketplace categories from DB) */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Select the marketplace categories you want to sell in. You can add more later.
            </p>
            {categoriesLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </div>
            ) : availableCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-10">No categories available</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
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
                      <Grid3X3 className="size-4 shrink-0 text-muted-foreground" />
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
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Address Line 1 *</Label>
              <Input value={form.addressLine1} onChange={(e) => update("addressLine1", e.target.value)} placeholder="Street address" required />
            </div>
            <div className="space-y-2">
              <Label>Address Line 2</Label>
              <Input value={form.addressLine2} onChange={(e) => update("addressLine2", e.target.value)} placeholder="Apt, suite, etc." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>City *</Label>
                <Input value={form.city} onChange={(e) => update("city", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>State *</Label>
                <Input value={form.state} onChange={(e) => update("state", e.target.value)} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Country</Label>
                <Input value={form.country} onChange={(e) => update("country", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Pincode *</Label>
                <Input value={form.pincode} onChange={(e) => update("pincode", e.target.value)} required />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Documents */}
        {step === 4 && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">Upload your documents to a file hosting service and paste the URL below, or enter the document reference.</p>
            {[
              { key: "gstCertificate", label: "GST Certificate" },
              { key: "panCard", label: "PAN Card" },
              { key: "aadhaarCard", label: "Aadhaar Card" },
              { key: "shopLicense", label: "Shop License" },
              { key: "cancelledCheque", label: "Cancelled Cheque" },
              { key: "profilePhoto", label: "Profile Photo" },
            ].map(({ key, label }) => (
              <div key={key} className="space-y-2">
                <Label>{label}</Label>
                <Input
                  value={(form.documents as any)[key]}
                  onChange={(e) => updateDoc(key, e.target.value)}
                  placeholder="Document URL or reference"
                />
              </div>
            ))}
          </div>
        )}

        {/* Step 5: Agreement */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-border p-4 space-y-3 text-sm text-muted-foreground">
              <p>By proceeding, you agree to Zoeport&apos;s Retailer Terms, Marketplace Agreement, and Privacy Policy. These documents govern your participation as a retailer on the Zoeport platform.</p>
              <p>Please review all terms carefully before submitting your application.</p>
            </div>

            {[
              { key: "agreeTerms", label: "I agree to Zoeport's Retailer Terms & Conditions" },
              { key: "agreeMarketplace", label: "I agree to the Marketplace Agreement" },
              { key: "agreePrivacy", label: "I agree to the Privacy Policy" },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={(form as any)[key]}
                  onChange={(e) => update(key, e.target.checked ? "true" : "")}
                  className="mt-0.5 size-4 rounded border-border accent-primary"
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <Button variant="outline" onClick={() => { setError(""); setStep((s) => s - 1) }} className="flex-1 h-12">
              <ChevronLeft className="size-4" />
              Back
            </Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button onClick={handleNext} className="flex-1 h-12">
              Next
              <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isPending} className="flex-1 h-12">
              {isPending && <Loader2 className="size-4 animate-spin" />}
              Submit Application
            </Button>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
