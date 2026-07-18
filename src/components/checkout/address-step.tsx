"use client"

import { useState } from "react"
import { Plus, MapPin, Check, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { IAddress } from "@/lib/db/models/user"

interface AddressStepProps {
  addresses: IAddress[]
  selected: IAddress | null
  onSelect: (addr: IAddress) => void
  onAdd: (addr: IAddress) => void
  onNext: () => void
}

const emptyForm: IAddress = {
  fullName: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  country: "US",
  isDefault: false,
  label: "Home",
}

export function AddressStep({
  addresses,
  selected,
  onSelect,
  onAdd,
  onNext,
}: AddressStepProps) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<IAddress>(emptyForm)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.fullName || !form.street || !form.city || !form.state || !form.zip) return
    onAdd(form)
    setShowForm(false)
    setForm(emptyForm)
  }

  if (showForm) {
    return (
      <div className="flex-1 px-4 overflow-y-auto pb-4">
        <h2 className="mb-4 text-sm font-semibold">New Address</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <InputField label="Full name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} />
          <InputField label="Street address" value={form.street} onChange={(v) => setForm({ ...form, street: v })} />
          <div className="grid grid-cols-2 gap-3">
            <InputField label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
            <InputField label="State" value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField label="ZIP code" value={form.zip} onChange={(v) => setForm({ ...form, zip: v })} />
            <InputField label="Phone" value={form.phone ?? ""} onChange={(v) => setForm({ ...form, phone: v })} type="tel" />
          </div>
          <button
            type="submit"
            className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
          >
            Save & Continue
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto pb-4">
      <div className="space-y-2 px-4">
        {addresses.map((addr, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(addr)}
            className={cn(
              "w-full rounded-xl border p-4 min-h-[56px] text-left transition-all active:scale-[0.99]",
              selected === addr
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50",
            )}
          >
            <div className="flex items-start gap-3">
              <MapPin className={cn("mt-0.5 size-5 shrink-0", selected === addr ? "text-primary" : "text-muted-foreground")} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{addr.fullName}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {addr.street}, {addr.city}, {addr.state} {addr.zip}
                </p>
                {addr.phone && <p className="text-xs text-muted-foreground mt-0.5">{addr.phone}</p>}
              </div>
              {selected === addr && <Check className="size-5 text-primary shrink-0" />}
            </div>
          </button>
        ))}
      </div>

      <div className="px-4 mt-3">
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-3.5 text-sm font-medium text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors active:scale-[0.99]"
        >
          <Plus className="size-4" />
          Add new address
        </button>
      </div>

      {selected && (
        <div className="px-4 mt-4">
          <button
            type="button"
            onClick={onNext}
            className="flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
          >
            Continue
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
      />
    </div>
  )
}
