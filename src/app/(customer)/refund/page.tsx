import { Container } from "@/components/layout/container"
import { RotateCcw, Clock, CreditCard, HelpCircle } from "lucide-react"
import Link from "next/link"

const policies = [
  {
    icon: RotateCcw,
    title: "Eligibility",
    items: [
      "Items must be reported within 24 hours of delivery.",
      "Products must be unused, unopened, and in original packaging (except for perishables).",
      "Damaged, expired, or incorrect items qualify for a full refund or replacement.",
    ],
  },
  {
    icon: Clock,
    title: "Process",
    items: [
      "Go to My Orders and select the order you want to return.",
      "Choose the item(s) and reason for return.",
      "Our team will review and approve within 24 hours.",
      "A pickup will be scheduled, or we may ask you to drop off at a nearby store.",
    ],
  },
  {
    icon: CreditCard,
    title: "Refunds",
    items: [
      "Refunds are processed within 5–7 business days after approval.",
      "Amount is credited to the original payment method.",
      "COD orders are refunded via UPI or bank transfer — please share your details.",
      "Partial refunds are issued if only certain items are returned.",
    ],
  },
  {
    icon: HelpCircle,
    title: "Exceptions",
    items: [
      "Perishable items (milk, bread, fruits, vegetables) are non-returnable unless spoiled.",
      "Personal care products (toothbrushes, razors, etc.) cannot be returned due to hygiene.",
      "Zoeport reserves the right to reject fraudulent or abusive return requests.",
    ],
  },
]

export default function RefundPage() {
  return (
    <Container className="space-y-8 py-6">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-10">
        <div className="flex items-center gap-3">
          <RotateCcw className="size-6" />
          <h1 className="text-2xl font-bold sm:text-3xl">Refund & Return Policy</h1>
        </div>
        <p className="mt-2 max-w-2xl text-emerald-100/80 text-sm">
          We want you to love every purchase. If something isn&apos;t right, we&apos;ll make it right.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {policies.map((p) => (
          <div key={p.title} className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <p.icon className="size-4 text-primary" />
              </div>
              <h2 className="text-sm font-semibold">{p.title}</h2>
            </div>
            <ul className="mt-3 space-y-2">
              {p.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 block size-1 shrink-0 rounded-full bg-primary/40" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-surface p-5 shadow-sm text-center">
        <HelpCircle className="mx-auto size-6 text-primary/40" />
        <p className="mt-2 text-sm font-semibold">Need help with a return?</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Contact us at{" "}
          <Link href="mailto:info@zoeport.com" className="text-primary hover:underline font-medium">
            info@zoeport.com
          </Link>{" "}
          or call{" "}
          <Link href="tel:+918796860766" className="text-primary hover:underline font-medium">
            +91 87968 60766
          </Link>
        </p>
      </div>
    </Container>
  )
}
