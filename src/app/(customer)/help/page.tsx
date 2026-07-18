import { Container } from "@/components/layout/container"
import { HelpCircle, ShoppingBag, Truck, CreditCard, RotateCcw, MessageCircle, ChevronRight } from "lucide-react"

const faqs = [
  {
    icon: ShoppingBag,
    q: "How do I place an order?",
    a: "Browse products, add items to your cart, then proceed to checkout. Select your delivery address, choose a delivery slot, pick a payment method, and confirm your order.",
  },
  {
    icon: Truck,
    q: "What are the delivery options?",
    a: "We offer same-day and scheduled delivery slots. You can choose from available 2-hour windows during checkout. Delivery is free on orders over ₹500.",
  },
  {
    icon: CreditCard,
    q: "What payment methods are accepted?",
    a: "We accept Credit/Debit Cards, Cash on Delivery (COD), and Bank Transfers. All payments are processed securely.",
  },
  {
    icon: RotateCcw,
    q: "Can I cancel or modify my order?",
    a: "Orders can be cancelled before they are dispatched. Contact our support team as soon as possible if you need to make changes.",
  },
  {
    icon: MessageCircle,
    q: "How do I contact support?",
    a: "You can reach us via email at support@zoeport.com or call us at +1 (555) 123-4567. Our support team is available Monday through Saturday, 8 AM to 8 PM.",
  },
]

export default function HelpPage() {
  return (
    <Container className="py-4 space-y-6">
      <div>
        <h1 className="text-xl font-bold">Help & Support</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Find answers to common questions
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <details
            key={i}
            className="group rounded-xl border border-border bg-surface shadow-sm overflow-hidden"
          >
            <summary className="flex items-center gap-3 px-4 py-3.5 cursor-pointer list-none active:bg-accent/50 transition-colors">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <faq.icon className="size-4 text-primary" />
              </div>
              <span className="flex-1 text-sm font-medium">{faq.q}</span>
              <ChevronRight className="size-4 text-muted-foreground/40 transition-transform group-open:rotate-90" />
            </summary>
            <div className="px-4 pb-4 pl-16">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {faq.a}
              </p>
            </div>
          </details>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-surface p-5 shadow-sm text-center space-y-3">
        <HelpCircle className="mx-auto size-8 text-primary/40" />
        <div>
          <p className="text-sm font-semibold">Still need help?</p>
          <p className="text-sm text-muted-foreground mt-1">
            Email us at{" "}
            <a
              href="mailto:support@zoeport.com"
              className="text-primary font-medium hover:underline"
            >
              support@zoeport.com
            </a>{" "}
            or call{" "}
            <a
              href="tel:+15551234567"
              className="text-primary font-medium hover:underline"
            >
              +1 (555) 123-4567
            </a>
          </p>
        </div>
      </div>
    </Container>
  )
}
