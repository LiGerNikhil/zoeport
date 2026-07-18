"use client"

import { useState, useEffect } from "react"
import { Save, AlertCircle, CheckCircle2, Store, Truck, Percent, Hash, Globe, Mail, Phone } from "lucide-react"
import { cn } from "@/lib/utils"

interface StoreSettings {
  storeName: string
  storeEmail: string
  storePhone: string
  deliveryFee: number
  freeDeliveryMin: number
  taxRate: number
  maxOrderItems: number
  orderPrefix: string
  timezone: string
}

export function SettingsForm() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    fetchSettings()
  }, [])

  async function fetchSettings() {
    try {
      const res = await fetch("/api/admin/settings")
      if (res.ok) {
        const data = await res.json()
        setSettings(data.settings)
      }
    } catch { /* silent */ }
    finally { setLoading(false) }
  }

  function handleChange(field: keyof StoreSettings, value: string) {
    if (!settings) return
    setSettings((prev) => prev ? { ...prev, [field]: value } : prev)
    setSuccess("")
    setError("")
  }

  async function handleSave() {
    if (!settings) return
    setSaving(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      if (!res.ok) throw new Error("Failed to save")
      setSuccess("Settings saved successfully")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 space-y-4 animate-pulse">
        <div className="h-6 w-32 bg-muted rounded" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-3 w-20 bg-muted rounded" />
              <div className="h-10 bg-muted rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center text-muted-foreground text-sm">
        Could not load settings
      </div>
    )
  }

  const fields: { key: keyof StoreSettings; label: string; type: string; icon: typeof Store; placeholder?: string; prefix?: string }[] = [
    { key: "storeName", label: "Store Name", type: "text", icon: Store, placeholder: "Zoeport" },
    { key: "storeEmail", label: "Store Email", type: "email", icon: Mail, placeholder: "hello@zoeport.com" },
    { key: "storePhone", label: "Store Phone", type: "text", icon: Phone, placeholder: "+1 (555) 000-0000" },
    { key: "deliveryFee", label: "Delivery Fee ($)", type: "number", icon: Truck, prefix: "$" },
    { key: "freeDeliveryMin", label: "Free Delivery Minimum ($)", type: "number", icon: Truck, prefix: "$" },
    { key: "taxRate", label: "Tax Rate", type: "number", icon: Percent },
    { key: "maxOrderItems", label: "Max Items Per Order", type: "number", icon: Hash },
    { key: "orderPrefix", label: "Order Number Prefix", type: "text", icon: Hash, placeholder: "ZP" },
    { key: "timezone", label: "Timezone", type: "text", icon: Globe, placeholder: "America/New_York" },
  ]

  return (
    <div className="rounded-xl border border-border bg-surface shadow-sm">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="text-sm font-bold">Store Configuration</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Update your store&apos;s general settings
        </p>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          {fields.map(({ key, label, type, icon: Icon, placeholder, prefix }) => (
            <div key={key} className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Icon className="size-3.5" />
                {label}
              </label>
              <div className="relative">
                {prefix && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground/60">
                    {prefix}
                  </span>
                )}
                <input
                  type={type}
                  value={String(settings[key] ?? "")}
                  onChange={(e) => {
                    if (type === "number") {
                      handleChange(key, e.target.value)
                    } else {
                      handleChange(key, e.target.value)
                    }
                  }}
                  placeholder={placeholder}
                  step={key === "taxRate" ? "0.01" : "0.01"}
                  min={key === "maxOrderItems" ? "1" : "0"}
                  className={cn(
                    "w-full rounded-lg border border-border bg-background py-2.5 text-sm outline-none transition-colors focus:border-primary/50",
                    prefix ? "pl-7 pr-3" : "px-3",
                  )}
                />
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-lg bg-success/10 border border-success/20 p-3 text-sm text-success">
            <CheckCircle2 className="size-4 shrink-0" />
            {success}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:scale-[0.97] transition-all disabled:opacity-50"
          >
            <Save className="size-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>
    </div>
  )
}
