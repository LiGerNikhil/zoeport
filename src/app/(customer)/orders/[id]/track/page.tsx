import { notFound } from "next/navigation"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"
import { OrderTrack } from "@/components/customer/order-track"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export default async function OrderTrackPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) return notFound()

  await connectToDatabase()

  const raw = await Order.findOne({ _id: id, user: session.user.id }).lean()
  if (!raw) return notFound()

  const order = serialize(raw) as Record<string, unknown>

  return (
    <OrderTrack
      initialData={{
        _id: order._id as string,
        orderNumber: order.orderNumber as string,
        orderStatus: order.orderStatus as string,
        items: ((order.items as any[]) ?? []).map((i: any) => ({
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image ?? null,
        })),
        deliverySlot: order.deliverySlot
          ? (order.deliverySlot as { date: string; time: string })
          : null,
        total: order.total as number,
        createdAt: order.createdAt as string,
      }}
    />
  )
}
