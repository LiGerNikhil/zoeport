import { redirect } from "next/navigation"
import { auth } from "@/lib/auth/auth"
import { RetailerLayoutShell } from "@/components/retailer/retailer-layout"

export default async function RetailerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    redirect("/login")
  }

  return <RetailerLayoutShell>{children}</RetailerLayoutShell>
}
