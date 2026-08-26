import Link from "next/link";
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
} from "lucide-react";

const categories = [
  { name: "Munchies & Snacks", href: "/categories/munchies-snacks" },
  { name: "Beverages", href: "/categories/beverages" },
  { name: "Instant & Frozen", href: "/categories/instant-frozen-food" },
  { name: "Bakery & Biscuits", href: "/categories/bakery-biscuits" },
  { name: "Beauty & Hygiene", href: "/categories/beauty-hygiene" },
  { name: "Kitchen Staples", href: "/categories/kitchen-staples" },
  { name: "Personal Care", href: "/categories/personal-care" },
  { name: "Health & Wellness", href: "/categories/health-wellness" },
];

const quickLinks = [
  { name: "About Us", href: "/about" },
  { name: "Careers", href: "/careers" },
  { name: "Help & Support", href: "/help" },
  { name: "Terms of Service", href: "/terms" },
  { name: "Privacy Policy", href: "/privacy" },
  { name: "Refund Policy", href: "/refund" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-emerald-800/20 bg-emerald-900 text-emerald-50">
      {/* Main footer grid */}
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="block">
              <img
                src="/images/logo.png"
                alt="Zoeport"
                className="h-9 w-auto"
              />
            </Link>
            <p className="text-sm leading-relaxed text-emerald-200/70">
              Your everyday essentials delivered in minutes. Fresh groceries,
              household items, and more — right to your doorstep.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-emerald-200">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group flex items-center gap-1.5 text-sm text-emerald-200/70 transition-colors hover:text-emerald-200"
                  >
                    <ChevronRight className="size-3 shrink-0 text-emerald-500 transition-transform group-hover:translate-x-0.5" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-emerald-200">
              Top Categories
            </h3>
            <ul className="space-y-2.5">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.name}>
                  <Link
                    href={cat.href}
                    className="group flex items-center gap-1.5 text-sm text-emerald-200/70 transition-colors hover:text-emerald-200"
                  >
                    <ChevronRight className="size-3 shrink-0 text-emerald-500 transition-transform group-hover:translate-x-0.5" />
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="space-y-6">
            <div>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-emerald-200">
                Contact Us
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5 text-sm text-emerald-200/70">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                  <address className="min-w-0 not-italic text-xs leading-relaxed sm:text-sm">
                    <span className="block font-medium text-emerald-100">
                      G-34, First Floor
                    </span>
                    <span className="block">Unnamed Road, Sector 3</span>
                    <span className="block">Near Denz</span>
                    <span className="block">Noida, Gautambuddha Nagar</span>
                    <span className="block">Uttar Pradesh - 201301, India</span>
                  </address>
                </li>
                <li>
                  <Link
                    href="tel:+918796860766"
                    className="flex items-center gap-2.5 text-sm text-emerald-200/70 transition-colors hover:text-emerald-200"
                  >
                    <Phone className="size-4 shrink-0 text-emerald-400" />
                    +91 87968 60766
                  </Link>
                </li>
                <li>
                  <Link
                    href="mailto:info@zoeport.com"
                    className="flex items-center gap-2.5 text-sm text-emerald-200/70 transition-colors hover:text-emerald-200"
                  >
                    <Mail className="size-4 shrink-0 text-emerald-400" />
                    info@zoeport.com
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-200">
                Stay Updated
              </h3>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="min-w-0 flex-1 rounded-lg border border-emerald-700/50 bg-emerald-800/30 px-3 py-2.5 text-sm text-emerald-50 placeholder:text-emerald-400/50 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                />
                <button
                  type="button"
                  className="shrink-0 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-400 active:scale-95"
                >
                  Subscribe
                </button>
              </div>
              <p className="mt-2 text-xs text-emerald-300/50">
                Get updates on new products &amp; deals
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="h-px bg-emerald-800/30" />
      </div>

      {/* Bottom bar */}
      <div className="mx-auto max-w-7xl px-5 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-emerald-300/50">
            &copy; {new Date().getFullYear()} Zoeport. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-emerald-300/50">
            <Link
              href="/privacy"
              className="hover:text-emerald-200 transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="hover:text-emerald-200 transition-colors"
            >
              Terms
            </Link>
            <Link
              href="/refund"
              className="hover:text-emerald-200 transition-colors"
            >
              Refund
            </Link>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-300/50">
            <span>We accept</span>
            <span className="flex gap-1.5">
              {["Visa", "MC", "UPI", "COD"].map((m) => (
                <span
                  key={m}
                  className="rounded-md bg-emerald-800/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-200"
                >
                  {m}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
