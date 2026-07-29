import { Container } from "@/components/layout/container"
import { Shield } from "lucide-react"

const sections = [
  {
    title: "1. Information We Collect",
    content:
      "We collect information you provide directly — name, email, phone number, delivery address, and payment details. We also automatically collect device information, usage data, and location data (with your consent) to improve our services.",
  },
  {
    title: "2. How We Use Your Information",
    content:
      "We use your data to process orders, deliver products, send order updates, provide customer support, and improve our platform. With your consent, we may send promotional offers and newsletters. You can opt out at any time.",
  },
  {
    title: "3. Data Sharing",
    content:
      "We share your information with retailers to fulfil orders, with payment processors to handle transactions, and with delivery partners to complete deliveries. We do not sell your personal data to third parties.",
  },
  {
    title: "4. Data Security",
    content:
      "We implement industry-standard encryption (SSL/TLS) and security measures to protect your data. However, no online service is 100% secure. We encourage you to use strong passwords and keep your account credentials confidential.",
  },
  {
    title: "5. Your Rights",
    content:
      "You have the right to access, update, or delete your personal data. You may also request a copy of the data we hold about you. To exercise these rights, please contact us at info@zoeport.com.",
  },
  {
    title: "6. Cookies",
    content:
      "We use cookies and similar technologies to enhance your browsing experience, analyse traffic, and personalise content. You can manage cookie preferences through your browser settings.",
  },
  {
    title: "7. Retention",
    content:
      "We retain your personal data for as long as your account is active or as needed to provide services. After account deletion, we may retain certain data for legal compliance and fraud prevention for up to 90 days.",
  },
  {
    title: "8. Contact",
    content:
      "For privacy-related inquiries, email us at info@zoeport.com or write to Zoeport, Noida, Uttar Pradesh, India.",
  },
]

export default function PrivacyPage() {
  return (
    <Container className="space-y-6 py-6">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-10">
        <div className="flex items-center gap-3">
          <Shield className="size-6" />
          <h1 className="text-2xl font-bold sm:text-3xl">Privacy Policy</h1>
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
