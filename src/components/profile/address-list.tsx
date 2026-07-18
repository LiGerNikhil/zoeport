"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { MapPin, Plus, Pencil, Trash2, Home, Briefcase, Map } from "lucide-react"
import { ErrorBanner } from "@/components/ui/error-banner"

interface Address {
  _id: string
  fullName: string
  street: string
  city: string
  state: string
  zip: string
  country: string
  phone?: string
  isDefault: boolean
  label?: string
}

interface FormData {
  fullName: string
  street: string
  city: string
  state: string
  zip: string
  country: string
  phone: string
  isDefault: boolean
  label: string
}

const EMPTY_FORM: FormData = {
  fullName: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  country: "US",
  phone: "",
  isDefault: false,
  label: "Home",
}

const LABEL_ICONS: Record<string, typeof Home> = {
  Home,
  Work: Briefcase,
  Other: Map,
}

export function AddressList() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const fetchAddresses = useCallback(async () => {
    try {
      const res = await fetch("/api/addresses")
      if (res.ok) {
        const data = await res.json()
        setAddresses(data.addresses ?? [])
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAddresses()
  }, [fetchAddresses])

  function openNew() {
    setEditId(null)
    setForm(EMPTY_FORM)
    setFormOpen(true)
    setError("")
  }

  function openEdit(addr: Address) {
    setEditId(addr._id)
    setForm({
      fullName: addr.fullName,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zip: addr.zip,
      country: addr.country,
      phone: addr.phone ?? "",
      isDefault: addr.isDefault,
      label: addr.label ?? "Home",
    })
    setFormOpen(true)
    setError("")
  }

  async function handleSave() {
    if (!form.fullName || !form.street || !form.city || !form.state || !form.zip) {
      setError("Please fill in all required fields")
      return
    }
    setSaving(true)
    setError("")
    try {
      const url = editId ? `/api/addresses/${editId}` : "/api/addresses"
      const method = editId ? "PATCH" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setFormOpen(false)
        fetchAddresses()
      } else {
        const data = await res.json()
        setError(data.error ?? "Something went wrong")
      }
    } catch {
      setError("Network error")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this address?")) return
    try {
      const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" })
      if (res.ok) fetchAddresses()
    } catch {
      /* silent */
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="animate-pulse rounded-xl border border-border p-4 space-y-2">
            <div className="h-4 w-1/3 bg-muted rounded" />
            <div className="h-3 w-2/3 bg-muted rounded" />
            <div className="h-3 w-1/2 bg-muted rounded" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Address cards */}
      <AnimatePresence mode="popLayout">
        {addresses.map((addr) => {
          const LabelIcon = LABEL_ICONS[addr.label ?? "Home"] ?? Home
          return (
            <motion.div
              key={addr._id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative rounded-xl border border-border bg-surface p-4 pl-12 shadow-sm"
            >
              {/* Map-pin decoration */}
              <div className="absolute left-3 top-4 flex flex-col items-center">
                <MapPin className="size-5 text-primary" />
                <div className="mt-0.5 h-6 w-0.5 rounded-full bg-primary/20" />
              </div>

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <LabelIcon className="size-3.5 text-muted-foreground" />
                    <span className="text-xs font-semibold uppercase text-muted-foreground">
                      {addr.label ?? "Home"}
                    </span>
                    {addr.isDefault && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-semibold">{addr.fullName}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {addr.street}
                    <br />
                    {addr.city}, {addr.state} {addr.zip}
                  </p>
                  {addr.phone && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{addr.phone}</p>
                  )}
                </div>

                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(addr)}
                    className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
                    aria-label="Edit address"
                  >
                    <Pencil className="size-4 text-muted-foreground" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(addr._id)}
                    className="flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:bg-accent active:scale-90 transition-transform"
                    aria-label="Delete address"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>

      {/* Add button */}
      {!formOpen && (
        <button
          type="button"
          onClick={openNew}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-3 text-sm font-medium text-muted-foreground hover:border-primary/50 hover:text-primary active:scale-[0.98] transition-all"
        >
          <Plus className="size-4" />
          Add new address
        </button>
      )}

      {/* Add/Edit form */}
      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
              <p className="text-sm font-semibold">
                {editId ? "Edit Address" : "New Address"}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <input
                    placeholder="Full name *"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    placeholder="Street / House no, area *"
                    value={form.street}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                  />
                </div>
                <input
                  placeholder="City *"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                />
                <input
                  placeholder="State *"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                />
                <input
                  placeholder="ZIP *"
                  value={form.zip}
                  onChange={(e) => setForm({ ...form, zip: e.target.value })}
                  className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                />
                <input
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Label picker */}
              <div className="flex gap-2">
                {(["Home", "Work", "Other"] as const).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setForm({ ...form, label: lbl })}
                    className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium transition-colors ${
                      form.label === lbl
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {/* Default toggle */}
              <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="size-4 accent-primary rounded"
                />
                Set as default address
              </label>

              {error && <ErrorBanner message={error} />}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-accent active:scale-[0.98] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
