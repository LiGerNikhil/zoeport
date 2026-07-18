import { SiteLayout } from "@/components/layout/site-layout"

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <SiteLayout>{children}</SiteLayout>
}
