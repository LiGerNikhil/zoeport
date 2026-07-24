import { Zap, Timer, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface PromoBannerProps {
  variant: "deal" | "trending" | "new"
  className?: string
}

const VARIANTS = {
  deal: {
    icon: Zap,
    title: "Mega Deals Today",
    subtitle: "Up to 50% off on daily essentials",
    bg: "from-red-500 to-orange-500",
    iconBg: "bg-white/20",
  },
  trending: {
    icon: TrendingUp,
    title: "Trending Now",
    subtitle: "Most popular items this week",
    bg: "from-violet-500 to-purple-600",
    iconBg: "bg-white/20",
  },
  new: {
    icon: Timer,
    title: "New Arrivals",
    subtitle: "Fresh stock just landed",
    bg: "from-emerald-500 to-teal-600",
    iconBg: "bg-white/20",
  },
}

export function PromoBanner({ variant, className }: PromoBannerProps) {
  const v = VARIANTS[variant]
  const Icon = v.icon

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl bg-gradient-to-r p-3 md:p-4 text-white",
        v.bg,
        className,
      )}
    >
      <div className={cn("flex size-10 items-center justify-center rounded-full shrink-0", v.iconBg)}>
        <Icon className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold">{v.title}</p>
        <p className="text-xs text-white/80">{v.subtitle}</p>
      </div>
    </div>
  )
}
