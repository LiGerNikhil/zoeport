import { Container } from "@/components/layout/container"
import { FileText } from "lucide-react"

const intro = [
  "Blink Commerce Private Limited (\"Zoeport,\" the \"Company,\" \"we,\" \"us,\" and \"our\") provides its website, mobile application, and related online services (collectively, the \"Services\") to you subject to the following Terms of Service (\"Terms\"). By accessing or using our Services, you agree to be bound by these Terms in addition to our Privacy Policy. We encourage you to read these Terms carefully to understand your rights and obligations.",
  "These Terms constitute a legally binding agreement between you and Zoeport. If you do not agree with any part of these Terms, you may not access or use our Services. Your continued use of our Services constitutes acceptance of these Terms, as may be amended from time to time.",
  "Should you have any clarifications regarding these Terms, please write to us at info@zoeport.com",
]

const sections = [
  {
    title: "1. Acceptance of Terms",
    paragraphs: [
      "By accessing or using the Services, creating an account, placing an order, or browsing our platform, you acknowledge that you have read, understood, and agree to be bound by these Terms, the Privacy Policy, and any other policies and guidelines referenced herein.",
      "We reserve the right to modify, amend, or replace these Terms at any time without prior notice. Any changes will be effective immediately upon posting on the Services. Your continued use of the Services after any such change constitutes your acceptance of the revised Terms. We encourage you to review these Terms periodically.",
    ],
  },
  {
    title: "2. Eligibility and Permissible Use",
    paragraphs: [
      "The Services are intended for users who are at least 18 years of age (\"Permissible Age\"). By using the Services, you represent and warrant that you are of Permissible Age and have the legal capacity to enter into a binding agreement.",
      "You agree to use the Services only for lawful purposes and in compliance with all applicable laws, rules, and regulations. You may not use the Services in any manner that could damage, disable, overburden, or impair the Services or interfere with any other party's use of the Services.",
    ],
  },
  {
    title: "3. Account Registration and Security",
    paragraphs: [
      "To access certain features of the Services, you may be required to register for an account. When registering, you must provide accurate, current, and complete information and keep such information updated at all times.",
    ],
    bullets: [
      "You are responsible for maintaining the confidentiality of your login credentials, including your username and password.",
      "You are solely responsible for all activities that occur under your account, whether or not authorised by you.",
      "You must notify us immediately of any unauthorised use of your account or any other breach of security.",
      "We may suspend or terminate your account if we reasonably believe that any information provided by you is inaccurate, incomplete, or fraudulent.",
      "You may not create multiple accounts to avail of promotional benefits more than once.",
    ],
  },
  {
    title: "4. Orders and Acceptance",
    paragraphs: [
      "All orders placed through the Services are subject to availability and acceptance. The display of a product on the Services does not constitute a binding offer to sell. An order is deemed accepted only when we confirm dispatch of the product or as otherwise communicated to you.",
    ],
    bullets: [
      "We reserve the right to cancel any order, in whole or in part, at our sole discretion, including but not limited to circumstances of stock unavailability, pricing or typographical errors, suspected fraud, or a breach of these Terms.",
      "In the event of cancellation after payment has been made, the amount will be refunded to the original payment method in accordance with our Refund Policy.",
      "Products sold through the Services may be fulfilled by independent retailers. In such cases, Zoeport facilitates the transaction between you and the retailer.",
    ],
  },
  {
    title: "5. Pricing and Payment",
    paragraphs: [
      "All prices displayed on the Services are in Indian Rupees (INR) and are inclusive of applicable taxes unless stated otherwise. Prices, offers, and availability of products are subject to change without prior notice.",
    ],
    bullets: [
      "Payment for orders may be made through the available payment methods at checkout, including UPI, credit/debit cards, net banking, and Cash on Delivery (COD).",
      "By submitting your payment information, you represent that you are authorised to use the chosen payment method.",
      "We may use third-party payment gateways to process payments, and such processing shall be subject to the respective terms of those providers.",
      "In the event of a payment failure, we will make reasonable efforts to facilitate a retry or process a refund for the amount charged, if any.",
    ],
  },
  {
    title: "6. Delivery Policy",
    paragraphs: [
      "We aim to deliver products within the delivery slots selected at checkout. Delivery times are estimates and are not guaranteed.",
    ],
    bullets: [
      "Delivery charges, if any, are displayed at checkout and may vary based on the delivery slot, location, and order value.",
      "We are not liable for delays caused by factors beyond our control, including but not limited to weather conditions, traffic, and government restrictions.",
      "For orders fulfilled by independent retailers, delivery may be carried out by the retailer's own logistics partner.",
      "The recipient must be available to receive the delivery at the scheduled time. In the event of failed delivery attempts, additional charges may apply.",
    ],
  },
  {
    title: "7. Returns, Refunds, and Cancellations",
    paragraphs: [
      "You may request a return or refund for damaged, expired, or incorrect items within the time frames specified in our Refund Policy.",
    ],
    bullets: [
      "Refunds are processed to the original payment method within 5–7 business days after approval.",
      "Perishable items are non-returnable unless they are spoiled or defective at the time of delivery.",
      "Products that have been used or opened may not be eligible for return unless they are defective.",
      "Orders may be cancelled before dispatch. Once an order has been dispatched, it cannot be cancelled.",
      "Zoeport reserves the right to reject returns that are fraudulent, abusive, or not in compliance with our Refund Policy.",
    ],
  },
  {
    title: "8. Retailers and Marketplace",
    paragraphs: [
      "Zoeport operates a multi-vendor marketplace. Independent retailers list and sell products on the Services, subject to approval by Zoeport.",
    ],
    bullets: [
      "Retailers are independent sellers and are solely responsible for the quality, authenticity, legality, and safety of the products they list and sell.",
      "Zoeport is not the seller of record for products listed by retailers, except where a product is sold directly by Zoeport.",
      "Retailers must comply with all applicable laws, maintain the quality standards specified by Zoeport, and honour their obligations to customers.",
      "Zoeport may remove or suspend any retailer or product listing at its sole discretion in case of non-compliance.",
    ],
  },
  {
    title: "9. Intellectual Property",
    paragraphs: [
      "All content available through the Services, including but not limited to text, graphics, logos, icons, images, audio clips, software, and the overall look and feel of the platform, is the property of Zoeport, its licensors, or its content providers, and is protected by applicable intellectual property laws.",
    ],
    bullets: [
      "You may not reproduce, distribute, modify, create derivative works of, publicly display, or otherwise exploit any content from the Services without our prior written consent.",
      "The name \"Zoeport\" and all related logos, taglines, and product names are trademarks of Zoeport and may not be used without prior written permission.",
    ],
  },
  {
    title: "10. Prohibited Conduct",
    paragraphs: [
      "You agree not to engage in any of the following activities in connection with your use of the Services:",
    ],
    bullets: [
      "Violating any applicable law, statute, ordinance, or regulation.",
      "Using the Services for any fraudulent or unlawful purpose, including placing fraudulent orders.",
      "Impersonating any person or entity or misrepresenting your affiliation with any person or entity.",
      "Interfering with or disrupting the security, integrity, or performance of the Services.",
      "Attempting to gain unauthorised access to the Services, other users' accounts, or computer systems.",
      "Uploading or transmitting any virus, malware, or other harmful code.",
      "Scraping, mining, or harvesting data from the Services without prior written consent.",
      "Reselling or transferring the Services or any benefits derived therefrom without our consent.",
    ],
  },
  {
    title: "11. Third-Party Links and Services",
    paragraphs: [
      "The Services may contain links to third-party websites, applications, or services that are not owned or controlled by Zoeport. We are not responsible for the content, policies, or practices of any third-party websites or services.",
      "Your interactions with any third-party website or service are solely between you and the third party. We strongly encourage you to review the terms and privacy policies of any third-party services before using them.",
    ],
  },
  {
    title: "12. Disclaimer of Warranties",
    paragraphs: [
      "The Services and all products, content, and materials available through them are provided on an \"as is\" and \"as available\" basis, without warranties of any kind, whether express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement.",
      "We do not warrant that the Services will be uninterrupted, timely, secure, or error-free, or that defects will be corrected. Any material downloaded or otherwise obtained through the use of the Services is done at your own discretion and risk.",
    ],
  },
  {
    title: "13. Limitation of Liability",
    paragraphs: [
      "To the maximum extent permitted by applicable law, Zoeport, its directors, employees, agents, and affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, arising out of or in connection with your use of the Services or any products purchased through them.",
      "Our total aggregate liability arising out of or in connection with these Terms or your use of the Services shall not exceed the total amount paid by you for the specific order giving rise to the claim.",
    ],
  },
  {
    title: "14. Indemnification",
    paragraphs: [
      "You agree to indemnify, defend, and hold harmless Zoeport, its subsidiaries and affiliates, and their respective directors, officers, employees, and agents, from and against any and all claims, liabilities, damages, losses, costs, and expenses (including reasonable attorneys' fees) arising out of or in connection with:",
    ],
    bullets: [
      "your use of the Services;",
      "your violation of these Terms;",
      "your violation of any rights of a third party; or",
      "any activity conducted through your account.",
    ],
  },
  {
    title: "15. Termination",
    paragraphs: [
      "We may terminate or suspend your access to the Services, in whole or in part, at any time and for any reason, including without limitation, for breach of these Terms, without prior notice or liability.",
      "Upon termination, your right to use the Services will immediately cease. Provisions of these Terms which by their nature should survive termination shall survive, including without limitation, intellectual property, warranty disclaimers, indemnification, and limitation of liability.",
      "You may discontinue your use of the Services at any time and may request deletion of your account in accordance with our Privacy Policy.",
    ],
  },
  {
    title: "16. Governing Law and Dispute Resolution",
    paragraphs: [
      "These Terms shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law principles.",
      "Any dispute, controversy, or claim arising out of or in connection with these Terms, or the breach, termination, or invalidity thereof, shall first be attempted to be resolved through good-faith negotiations between the parties.",
      "If the dispute is not resolved through negotiations within a reasonable period, it shall be subject to the exclusive jurisdiction of the courts of Noida, Uttar Pradesh, India.",
    ],
  },
  {
    title: "17. Grievance Redressal",
    paragraphs: [
      "In compliance with applicable law, we have established a grievance redressal mechanism. If you have any complaints or grievances regarding the Services, products, or any content, you may contact our Grievance Officer at the details provided below.",
      "We will endeavour to resolve your grievance within the time frame prescribed under applicable law.",
    ],
    bullets: [
      "Name: Grievance Officer, Zoeport",
      "Email: info@zoeport.com",
      "Phone: +91 87968 60766",
      "Address: Zoeport, Noida, Uttar Pradesh, India",
    ],
  },
  {
    title: "18. Contact Information",
    paragraphs: [
      "For questions, comments, or requests regarding these Terms, you may contact us at:",
    ],
    bullets: [
      "Email: info@zoeport.com",
      "Phone: +91 87968 60766",
      "Address: Zoeport, Noida, Uttar Pradesh, India",
    ],
  },
]

interface Section {
  title: string
  paragraphs?: string[]
  paragraphsAfter?: string[]
  bullets?: string[]
}

export default function TermsPage() {
  return (
    <Container className="space-y-6 py-6">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white sm:p-10">
        <div className="flex items-center gap-3">
          <FileText className="size-6" />
          <h1 className="text-2xl font-bold sm:text-3xl">Terms of Service</h1>
        </div>
        <p className="mt-2 max-w-2xl text-emerald-100/80 text-sm">
          Blink Commerce Private Limited
        </p>
      </div>

      <div className="space-y-4">
        {intro.map((p, i) => (
          <p
            key={`intro-${i}`}
            className="text-sm text-muted-foreground leading-relaxed"
          >
            {p}
          </p>
        ))}
      </div>

      <div className="space-y-4">
        {sections.map((s: Section) => (
          <div
            key={s.title}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="text-sm font-semibold">{s.title}</h2>
            {s.paragraphs?.map((p, i) => (
              <p
                key={`p-${i}`}
                className="mt-3 text-sm text-muted-foreground leading-relaxed"
              >
                {p}
              </p>
            ))}
            {s.bullets && (
              <ul className="mt-3 space-y-2">
                {s.bullets.map((b, i) => (
                  <li
                    key={`b-${i}`}
                    className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed"
                  >
                    <span className="mt-2 block size-1 shrink-0 rounded-full bg-primary/40" />
                    {b}
                  </li>
                ))}
              </ul>
            )}
            {s.paragraphsAfter?.map((p, i) => (
              <p
                key={`pa-${i}`}
                className="mt-3 text-sm text-muted-foreground leading-relaxed"
              >
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>
    </Container>
  )
}
