"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Shield,
  Edit3,
  Save,
  X,
  Globe,
  Calendar,
  Percent,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface ProfileData {
  retailer: {
    businessName: string
    gstNumber: string
    panNumber: string
    businessType: string
    category: string
    yearsInBusiness: number
    website?: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    country: string
    pincode: string
    status: string
    commissionRate: number
    createdAt: string
  } | null
  user: {
    name: string
    email: string
    phone?: string
    role: string
  } | null
}

type Tab = "business" | "contact" | "address" | "account"

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  under_review: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  suspended: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
}

const TABS: { key: Tab; label: string; icon: typeof Building2 }[] = [
  { key: "business", label: "Business Info", icon: Building2 },
  { key: "contact", label: "Contact Info", icon: User },
  { key: "address", label: "Address", icon: MapPin },
  { key: "account", label: "Account Settings", icon: Shield },
]

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2
  label: string
  value?: string | number | null
}) {
  return (
    <div className="flex items-start gap-3 py-3">
      <Icon className="size-4 text-muted-foreground mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium break-words">{value || "—"}</p>
      </div>
    </div>
  )
}

function EditField({
  icon: Icon,
  label,
  value,
  onChange,
  type = "text",
  disabled,
}: {
  icon: typeof Building2
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  disabled?: boolean
}) {
  return (
    <div className="flex items-center gap-3 py-2">
      <Icon className="size-4 text-muted-foreground mt-2.5 shrink-0" />
      <div className="flex-1">
        <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="h-9"
        />
      </div>
    </div>
  )
}

export function RetailerProfile() {
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState<Tab>("business")
  const [editingBusiness, setEditingBusiness] = useState(false)
  const [editingAddress, setEditingAddress] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")

  const [businessDraft, setBusinessDraft] = useState({
    businessName: "",
    businessType: "",
    category: "",
    gstNumber: "",
    panNumber: "",
    yearsInBusiness: 0,
    website: "",
  })

  const [addressDraft, setAddressDraft] = useState({
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
  })

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/retailer/profile")
      if (!res.ok) throw new Error("Failed to fetch profile")
      const json = await res.json()
      setData(json)
      if (json.retailer) {
        setBusinessDraft({
          businessName: json.retailer.businessName || "",
          businessType: json.retailer.businessType || "",
          category: json.retailer.category || "",
          gstNumber: json.retailer.gstNumber || "",
          panNumber: json.retailer.panNumber || "",
          yearsInBusiness: json.retailer.yearsInBusiness ?? 0,
          website: json.retailer.website || "",
        })
        setAddressDraft({
          addressLine1: json.retailer.addressLine1 || "",
          addressLine2: json.retailer.addressLine2 || "",
          city: json.retailer.city || "",
          state: json.retailer.state || "",
          country: json.retailer.country || "",
          pincode: json.retailer.pincode || "",
        })
      }
    } catch {
      setError("Failed to load profile")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSaveBusiness = async () => {
    setSaving(true)
    setSaveError("")
    try {
      const res = await fetch("/api/retailer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "business", ...businessDraft }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.error || "Failed to save")
      }
      setEditingBusiness(false)
      await fetchData()
    } catch (e: any) {
      setSaveError(e.message || "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAddress = async () => {
    setSaving(true)
    setSaveError("")
    try {
      const res = await fetch("/api/retailer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "address", ...addressDraft }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.error || "Failed to save")
      }
      setEditingAddress(false)
      await fetchData()
    } catch (e: any) {
      setSaveError(e.message || "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  const cancelBusinessEdit = () => {
    if (data?.retailer) {
      setBusinessDraft({
        businessName: data.retailer.businessName || "",
        businessType: data.retailer.businessType || "",
        category: data.retailer.category || "",
        gstNumber: data.retailer.gstNumber || "",
        panNumber: data.retailer.panNumber || "",
        yearsInBusiness: data.retailer.yearsInBusiness ?? 0,
        website: data.retailer.website || "",
      })
    }
    setEditingBusiness(false)
    setSaveError("")
  }

  const cancelAddressEdit = () => {
    if (data?.retailer) {
      setAddressDraft({
        addressLine1: data.retailer.addressLine1 || "",
        addressLine2: data.retailer.addressLine2 || "",
        city: data.retailer.city || "",
        state: data.retailer.state || "",
        country: data.retailer.country || "",
        pincode: data.retailer.pincode || "",
      })
    }
    setEditingAddress(false)
    setSaveError("")
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-3xl">
        <div className="h-8 w-40 rounded-lg bg-muted" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-28 rounded-lg bg-muted" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-muted" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <button type="button" onClick={fetchData} className="mt-3 text-sm font-medium text-primary hover:underline">
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!data?.retailer) {
    return (
      <div className="max-w-3xl">
        <div className="rounded-xl border border-border bg-background p-6 text-center">
          <Building2 className="size-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium">No retailer profile found</p>
          <p className="text-xs text-muted-foreground mt-1">Please complete your retailer registration</p>
        </div>
      </div>
    )
  }

  const { retailer, user } = data
  const statusColor = STATUS_COLORS[retailer.status] ?? "bg-muted text-muted-foreground"

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Profile</h1>
          <p className="text-sm text-muted-foreground">Your business and account details</p>
        </div>
        <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize", statusColor)}>
          {retailer.status.replace("_", " ")}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap",
              activeTab === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <tab.icon className="size-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {saveError && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {saveError}
        </div>
      )}

      {/* Business Info Tab */}
      {activeTab === "business" && (
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Business Information</h2>
            </div>
            {!editingBusiness ? (
              <Button variant="ghost" size="sm" onClick={() => setEditingBusiness(true)}>
                <Edit3 className="size-3.5" />
                Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={cancelBusinessEdit} disabled={saving}>
                  <X className="size-3.5" />
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSaveBusiness} disabled={saving}>
                  <Save className="size-3.5" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            )}
          </div>

          <div className="divide-y divide-border">
            {editingBusiness ? (
              <>
                <EditField icon={Building2} label="Business Name" value={businessDraft.businessName} onChange={(v) => setBusinessDraft((p) => ({ ...p, businessName: v }))} />
                <EditField icon={Building2} label="Business Type" value={businessDraft.businessType} onChange={(v) => setBusinessDraft((p) => ({ ...p, businessType: v }))} />
                <EditField icon={Building2} label="Category" value={businessDraft.category} onChange={(v) => setBusinessDraft((p) => ({ ...p, category: v }))} />
                <EditField icon={CreditCard} label="GST Number" value={businessDraft.gstNumber} onChange={(v) => setBusinessDraft((p) => ({ ...p, gstNumber: v }))} />
                <EditField icon={CreditCard} label="PAN Number" value={businessDraft.panNumber} onChange={(v) => setBusinessDraft((p) => ({ ...p, panNumber: v }))} />
                <EditField icon={Building2} label="Years in Business" value={String(businessDraft.yearsInBusiness)} onChange={(v) => setBusinessDraft((p) => ({ ...p, yearsInBusiness: Number(v) || 0 }))} type="number" />
                <EditField icon={Globe} label="Website" value={businessDraft.website} onChange={(v) => setBusinessDraft((p) => ({ ...p, website: v }))} />
              </>
            ) : (
              <>
                <InfoRow icon={Building2} label="Business Name" value={retailer.businessName} />
                <InfoRow icon={Building2} label="Business Type" value={retailer.businessType} />
                <InfoRow icon={Building2} label="Category" value={retailer.category} />
                <InfoRow icon={CreditCard} label="GST Number" value={retailer.gstNumber} />
                <InfoRow icon={CreditCard} label="PAN Number" value={retailer.panNumber} />
                <InfoRow icon={Building2} label="Years in Business" value={retailer.yearsInBusiness} />
                <InfoRow icon={Globe} label="Website" value={retailer.website} />
              </>
            )}
          </div>
        </div>
      )}

      {/* Contact Info Tab */}
      {activeTab === "contact" && (
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Contact Information</h2>
          </div>
          <div className="divide-y divide-border">
            <InfoRow icon={User} label="Owner Name" value={user?.name} />
            <InfoRow icon={Mail} label="Email Address" value={user?.email} />
            <InfoRow icon={Phone} label="Phone Number" value={user?.phone} />
          </div>
        </div>
      )}

      {/* Address Tab */}
      {activeTab === "address" && (
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Business Address</h2>
            </div>
            {!editingAddress ? (
              <Button variant="ghost" size="sm" onClick={() => setEditingAddress(true)}>
                <Edit3 className="size-3.5" />
                Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={cancelAddressEdit} disabled={saving}>
                  <X className="size-3.5" />
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSaveAddress} disabled={saving}>
                  <Save className="size-3.5" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            )}
          </div>

          <div className="divide-y divide-border">
            {editingAddress ? (
              <>
                <EditField icon={MapPin} label="Address Line 1" value={addressDraft.addressLine1} onChange={(v) => setAddressDraft((p) => ({ ...p, addressLine1: v }))} />
                <EditField icon={MapPin} label="Address Line 2" value={addressDraft.addressLine2} onChange={(v) => setAddressDraft((p) => ({ ...p, addressLine2: v }))} />
                <EditField icon={MapPin} label="City" value={addressDraft.city} onChange={(v) => setAddressDraft((p) => ({ ...p, city: v }))} />
                <EditField icon={MapPin} label="State" value={addressDraft.state} onChange={(v) => setAddressDraft((p) => ({ ...p, state: v }))} />
                <EditField icon={MapPin} label="Country" value={addressDraft.country} onChange={(v) => setAddressDraft((p) => ({ ...p, country: v }))} />
                <EditField icon={MapPin} label="Pincode" value={addressDraft.pincode} onChange={(v) => setAddressDraft((p) => ({ ...p, pincode: v }))} />
              </>
            ) : (
              <>
                <InfoRow icon={MapPin} label="Address Line 1" value={retailer.addressLine1} />
                <InfoRow icon={MapPin} label="Address Line 2" value={retailer.addressLine2} />
                <InfoRow icon={MapPin} label="City" value={retailer.city} />
                <InfoRow icon={MapPin} label="State" value={retailer.state} />
                <InfoRow icon={MapPin} label="Pincode" value={retailer.pincode} />
                <InfoRow icon={MapPin} label="Country" value={retailer.country} />
              </>
            )}
          </div>
        </div>
      )}

      {/* Account Settings Tab */}
      {activeTab === "account" && (
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Account Settings</h2>
          </div>
          <div className="divide-y divide-border">
            <InfoRow icon={Percent} label="Commission Rate" value={`${retailer.commissionRate}%`} />
            <InfoRow icon={Calendar} label="Member Since" value={new Date(retailer.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })} />
            <div className="flex items-start gap-3 py-3">
              <Shield className="size-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Account Status</p>
                <span className={cn("mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", statusColor)}>
                  {retailer.status.replace("_", " ")}
                </span>
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Commission rate is set by the admin and cannot be changed here.
          </p>
        </div>
      )}
    </div>
  )
}
