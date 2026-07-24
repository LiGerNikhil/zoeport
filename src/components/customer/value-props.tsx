import { Truck, CreditCard, RotateCcw, Headphones } from "lucide-react"

const PROPS = [
  { icon: Truck, label: "Free Delivery", sub: "On orders above ₹500" },
  { icon: CreditCard, label: "Secure Payment", sub: "UPI, Cards & more" },
  { icon: RotateCcw, label: "Easy Returns", sub: "7-day return policy" },
  { icon: Headphones, label: "24/7 Support", sub: "Chat with us anytime" },
]

export function ValueProps() {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
      {PROPS.map((p) => (
        <div
          key={p.label}
          className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3 py-2.5"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <p.icon className="size-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground">{p.label}</p>
            <p className="text-[10px] text-muted-foreground leading-tight">{p.sub}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
