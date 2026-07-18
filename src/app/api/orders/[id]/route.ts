import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  await connectToDatabase()

  const order = await Order.findOne({ _id: id, user: session.user.id })
    .select("orderNumber orderStatus paymentStatus items deliverySlot subtotal tax shipping total createdAt")
    .lean()

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({
    _id: order._id.toString(),
    orderNumber: order.orderNumber,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    items: (order.items ?? []).map((i) => ({
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      image: i.image ?? null,
    })),
    deliverySlot: order.deliverySlot
      ? { date: (order.deliverySlot as any).date, time: (order.deliverySlot as any).time }
      : null,
    subtotal: order.subtotal,
    tax: order.tax,
    shipping: order.shipping,
    total: order.total,
    createdAt: order.createdAt,
  })
}
