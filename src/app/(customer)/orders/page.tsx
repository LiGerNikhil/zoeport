import { redirect } from "next/navigation"
import { auth } from "@/lib/auth/auth"
import { Container } from "@/components/layout/container"
import { OrderHistory } from "@/components/profile/order-history"

export default async function OrdersPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login?callbackUrl=/orders")

  return (
    <Container className="py-4 space-y-4">
      <div>
        <h1 className="text-xl font-bold">My Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track and review your orders
        </p>
      </div>
      <OrderHistory />
    </Container>
  )
}
