import { Container } from "@/components/layout/container"
import { Briefcase, Users, Heart, Zap, GraduationCap, ArrowUpRight } from "lucide-react"
import Link from "next/link"

const positions = [
  {
    title: "Senior Full-Stack Developer",
    dept: "Engineering",
    loc: "Noida, India",
    type: "Full-time",
  },
  {
    title: "Product Manager — Retailer Platform",
    dept: "Product",
    loc: "Noida, India",
    type: "Full-time",
  },
  {
    title: "Operations Executive",
    dept: "Operations",
    loc: "Noida, India",
    type: "Full-time",
  },
  {
    title: "UI/UX Designer",
    dept: "Design",
    loc: "Remote",
    type: "Full-time",
  },
]

const perks = [
  { icon: Zap, title: "Fast-paced Environment", desc: "Ship daily, learn fast, make an impact." },
  { icon: GraduationCap, title: "Learning Budget", desc: "Courses, conferences, books — we invest in you." },
  { icon: Heart, title: "Health Cover", desc: "Comprehensive medical insurance for you & family." },
  { icon: Users, title: "Great Team", desc: "Work with passionate, driven individuals." },
]

export default function CareersPage() {
  return (
    <Container className="space-y-8 py-6">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-10">
        <h1 className="text-2xl font-bold sm:text-3xl">Join the Team</h1>
        <p className="mt-2 max-w-2xl text-emerald-100/80 text-sm leading-relaxed">
          Help us redefine quick commerce in India. We are looking for builders, thinkers, and
          hustlers who want to make a real impact.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {perks.map((p) => (
          <div key={p.title} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <p.icon className="size-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">{p.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{p.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-bold mb-4">Open Positions</h2>
        <div className="space-y-3">
          {positions.map((pos) => (
            <div
              key={pos.title}
              className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                  {pos.title}
                </h3>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{pos.dept}</span>
                  <span>&middot;</span>
                  <span>{pos.loc}</span>
                  <span>&middot;</span>
                  <span>{pos.type}</span>
                </div>
              </div>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground/40 transition-all group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Don&apos;t see a role that fits? Email us at{" "}
          <Link href="mailto:info@zoeport.com" className="text-primary hover:underline font-medium">
            info@zoeport.com
          </Link>
        </p>
      </div>
    </Container>
  )
}
