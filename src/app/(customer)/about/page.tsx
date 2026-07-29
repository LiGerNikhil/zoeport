import { Container } from "@/components/layout/container"
import { Store, Shield, Clock, Users, Leaf, Star } from "lucide-react"

const values = [
  { icon: Clock, title: "10-Min Delivery", desc: "Lightning-fast delivery so you never run out of essentials." },
  { icon: Star, title: "Premium Quality", desc: "Handpicked fresh produce and trusted brands, every time." },
  { icon: Shield, title: "100% Satisfaction", desc: "Hassle-free returns and refunds if anything isn't perfect." },
  { icon: Users, title: "Local First", desc: "Supporting local farmers, brands, and neighbourhood retailers." },
  { icon: Leaf, title: "Sustainable", desc: "Eco-friendly packaging and responsible sourcing." },
  { icon: Store, title: "Multi-Vendor", desc: "Thousands of products from verified local retailers." },
]

export default function AboutPage() {
  return (
    <Container className="space-y-8 py-6">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-10">
        <h1 className="text-2xl font-bold sm:text-3xl">About Zoeport</h1>
        <p className="mt-2 max-w-2xl text-emerald-100/80 text-sm leading-relaxed">
          We are on a mission to make everyday essentials accessible to every Indian household —
          delivered in minutes, straight from local retailers to your doorstep.
        </p>
      </div>

      {/* Story */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="text-lg font-bold">Our Story</h2>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Launched in 2023, Zoeport was born from a simple observation — running out of milk,
            bread, or your favourite snack at the last minute shouldn&apos;t be a problem. We connected
            neighbourhood retailers with customers through a seamless, app-like web experience.
          </p>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Today we serve thousands of happy customers across Noida, Delhi NCR, with a curated
            catalogue of 10,000+ products spanning groceries, personal care, home essentials, and more.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="text-lg font-bold">Our Mission</h2>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            To empower local retailers with technology and give customers an unbeatable
            experience — lowest wait times, freshest products, and zero compromise on quality.
          </p>
          <div className="mt-4 flex items-center gap-4 text-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">50+</p>
              <p className="text-xs text-muted-foreground">Retailers</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">10k+</p>
              <p className="text-xs text-muted-foreground">Products</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">10 min</p>
              <p className="text-xs text-muted-foreground">Avg. Delivery</p>
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div>
        <h2 className="text-lg font-bold mb-4">What We Stand For</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <v.icon className="size-5 text-primary" />
              <h3 className="mt-2 text-sm font-semibold">{v.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Container>
  )
}
