import { redirect } from "next/navigation"
import { auth } from "@/lib/auth/auth"
import { AdminLayoutShell } from "@/components/admin/admin-layout"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    redirect("/login")
  }

  return <AdminLayoutShell>{children}</AdminLayoutShell>
}
