import { Clock, Truck, ShieldCheck } from "lucide-react"

export function DeliveryStrip() {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5 md:px-4">
      <div className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-full bg-primary/10">
          <Clock className="size-4 text-primary" />
        </div>
        <div>
          <p className="text-xs font-bold text-foreground">Delivery in 10–20 mins</p>
          <p className="text-[10px] text-muted-foreground">Instant delivery to your door</p>
        </div>
      </div>
      <div className="hidden sm:flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Truck className="size-3.5 text-primary" />
          Free above ₹500
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="size-3.5 text-primary" />
          Safe & secure
        </span>
      </div>
    </div>
  )
}
