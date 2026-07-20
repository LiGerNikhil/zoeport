"use client"

import { useState } from "react"
import {
  HelpCircle,
  ChevronDown,
  ChevronRight,
  Mail,
  Phone,
  MessageSquare,
  BookOpen,
  Video,
  FileText,
  ExternalLink,
  Send,
  CheckCircle2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface FaqItem {
  question: string
  answer: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How do I add a new product?",
    answer:
      'Navigate to the Products section and click "Add New Product". Fill in the required fields including product name, description, price, category, and upload product images. Once submitted, the product will be reviewed by our admin team before going live.',
  },
  {
    question: "How do I manage inventory?",
    answer:
      "Go to the Inventory section to view and update stock levels for all your products. You can set low-stock alerts and update quantities in bulk. Each product card shows current stock levels and allows quick edits.",
  },
  {
    question: "How do I process orders?",
    answer:
      'Orders appear in the Orders section with their current status. Click on an order to view details. You can update the status to "Confirmed", "Shipped", or "Delivered" as you process them. Customers are automatically notified of status changes.',
  },
  {
    question: "How do I withdraw earnings?",
    answer:
      "Go to the Earnings section to view your available balance. Click \"Withdraw\" to request a payout. Minimum withdrawal amount is ₹500. Processing typically takes 2-3 business days. All transactions are recorded in your earnings history.",
  },
  {
    question: "Product approval process",
    answer:
      "After submitting a product, it enters a review queue. Our team typically reviews products within 24-48 hours. You'll receive a notification once the product is approved or if any changes are required. You can edit and resubmit rejected products.",
  },
  {
    question: "Commission and fees",
    answer:
      "The platform charges a commission on each sale, which is set based on your retailer agreement. You can view your current commission rate in Settings > Store Settings. Commission is automatically deducted from your earnings before payout.",
  },
]

const HELP_RESOURCES = [
  { label: "Documentation", description: "Browse our comprehensive guides", icon: BookOpen, href: "#" },
  { label: "Video Tutorials", description: "Step-by-step video walkthroughs", icon: Video, href: "#" },
  { label: "Seller Guidelines", description: "Policies and best practices", icon: FileText, href: "#" },
]

function AccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem
  isOpen: boolean
  onToggle: () => void
}) {
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 py-4 text-left"
      >
        <span className="text-sm font-medium">{item.question}</span>
        {isOpen ? (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        )}
      </button>
      {isOpen && (
        <div className="pb-4">
          <p className="text-sm text-muted-foreground leading-relaxed">{item.answer}</p>
        </div>
      )}
    </div>
  )
}

export function RetailerSupport() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [ticketSubmitted, setTicketSubmitted] = useState(false)

  const handleTicketSubmit = () => {
    setTicketSubmitted(true)
    setTimeout(() => setTicketSubmitted(false), 3000)
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-lg font-bold">Support</h1>
        <p className="text-sm text-muted-foreground">Get help and find answers to common questions</p>
      </div>

      {/* FAQ */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Frequently Asked Questions</h2>
        </div>
        <div>
          {FAQ_ITEMS.map((item, i) => (
            <AccordionItem
              key={i}
              item={item}
              isOpen={openFaq === i}
              onToggle={() => setOpenFaq(openFaq === i ? null : i)}
            />
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Contact Support</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <Mail className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">Email Us</p>
              <a href="mailto:support@zoeport.com" className="text-xs text-primary hover:underline">
                support@zoeport.com
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <Phone className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">Call Us</p>
              <p className="text-xs text-muted-foreground">+91 1800-XXX-XXXX (Mon–Sat, 9am–6pm)</p>
            </div>
          </div>

          <div className="pt-2">
            {ticketSubmitted ? (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-900/20 px-4 py-3 text-sm text-green-700 dark:text-green-400">
                <CheckCircle2 className="size-4 shrink-0" />
                Support ticket submitted! We&apos;ll get back to you within 24 hours.
              </div>
            ) : (
              <Button variant="outline" onClick={handleTicketSubmit}>
                <Send className="size-3.5" />
                Submit a Ticket
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Help Resources */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Help Resources</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {HELP_RESOURCES.map((resource) => (
            <a
              key={resource.label}
              href={resource.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-start gap-2 rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
            >
              <resource.icon className="size-5 text-primary" />
              <div>
                <p className="text-sm font-medium flex items-center gap-1">
                  {resource.label}
                  <ExternalLink className="size-3 text-muted-foreground" />
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{resource.description}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
