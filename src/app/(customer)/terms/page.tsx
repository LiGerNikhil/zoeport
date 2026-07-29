import { Container } from "@/components/layout/container"
import { FileText } from "lucide-react"

const sections = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using Zoeport, you agree to be bound by these Terms of Service. If you do not agree, please do not use our platform. We reserve the right to update these terms at any time, and continued use constitutes acceptance of changes.",
  },
  {
    title: "2. Account Registration",
    content:
      "You must provide accurate, complete information when creating an account. You are responsible for maintaining the confidentiality of your credentials and for all activities under your account. Notify us immediately of any unauthorised use.",
  },
  {
    title: "3. Orders & Payments",
    content:
      "All orders are subject to availability and acceptance. We reserve the right to cancel any order due to stock unavailability, pricing errors, or suspected fraud. Payment must be made via the available methods at checkout. Prices are in INR inclusive of applicable taxes.",
  },
  {
    title: "4. Delivery Policy",
    content:
      "Delivery times are estimates and not guaranteed. We strive to deliver within the selected slot but are not liable for delays caused by weather, traffic, or other factors beyond our control. Delivery charges, if any, are displayed at checkout.",
  },
  {
    title: "5. Returns & Refunds",
    content:
      "You may request a return or refund for damaged, expired, or incorrect items within 24 hours of delivery. Refunds are processed to the original payment method within 5–7 business days. See our Refund Policy for details.",
  },
  {
    title: "6. Retailer Terms",
    content:
      "Retailers are independent sellers using the Zoeport platform. Zoeport facilitates the transaction but is not the seller of record for retailer-listed products. Retailers must comply with all applicable laws and maintain product quality standards.",
  },
  {
    title: "7. Prohibited Conduct",
    content:
      "You agree not to misuse the platform, engage in fraudulent activity, interfere with the security or functionality of the service, or violate any applicable laws. Violation may result in account termination.",
  },
  {
    title: "8. Limitation of Liability",
    content:
      "Zoeport shall not be liable for any indirect, incidental, or consequential damages arising from the use of our platform. Our total liability is limited to the amount paid by you for the specific order in question.",
  },
  {
    title: "9. Governing Law",
    content:
      "These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Noida, Uttar Pradesh.",
  },
  {
    title: "10. Contact",
    content:
      "For questions about these terms, please contact us at info@zoeport.com or write to us at Zoeport HQ, Noida, Uttar Pradesh, India.",
  },
]

export default function TermsPage() {
  return (
    <Container className="space-y-6 py-6">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-10">
        <div className="flex items-center gap-3">
          <FileText className="size-6" />
          <h1 className="text-2xl font-bold sm:text-3xl">Terms of Service</h1>
        </div>
        <p className="mt-2 max-w-2xl text-emerald-100/80 text-sm">
          Last updated: January 2025
        </p>
      </div>

      <div className="space-y-4">
        {sections.map((s) => (
          <div
            key={s.title}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="text-sm font-semibold">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              {s.content}
            </p>
          </div>
        ))}
      </div>
    </Container>
  )
}
