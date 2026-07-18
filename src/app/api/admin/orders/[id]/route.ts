import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"

const STATUS_FLOW: Record<string, string | null> = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "shipped",
  shipped: "delivered",
  delivered: null,
  cancelled: null,
}

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  await connectToDatabase()

  const order = await Order.findById(id)
    .populate("user", "name email")
    .lean()

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const serialized = serialize(order)

  return NextResponse.json({
    order: {
      _id: serialized._id,
      orderNumber: serialized.orderNumber,
      orderStatus: serialized.orderStatus,
      paymentStatus: serialized.paymentStatus,
      paymentMethod: serialized.paymentMethod ?? null,
      subtotal: serialized.subtotal,
      tax: serialized.tax,
      shipping: serialized.shipping,
      total: serialized.total,
      items: serialized.items.map((item: any) => ({
        _id: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image ?? null,
      })),
      shippingAddress: serialized.shippingAddress ?? null,
      deliverySlot: serialized.deliverySlot ?? null,
      user: serialized.user
        ? { _id: serialized.user._id.toString(), name: serialized.user.name, email: serialized.user.email }
        : null,
      createdAt: serialized.createdAt,
      updatedAt: serialized.updatedAt,
    },
  })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json()
  const { orderStatus } = body

  if (!orderStatus) {
    return NextResponse.json({ error: "orderStatus required" }, { status: 400 })
  }

  const validStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]
  if (!validStatuses.includes(orderStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 })
  }

  await connectToDatabase()

  const order = await Order.findByIdAndUpdate(
    id,
    { $set: { orderStatus } },
    { new: true },
  ).lean()

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const nextStatus = STATUS_FLOW[orderStatus] ?? null

  return NextResponse.json({
    success: true,
    order: { _id: order._id.toString(), orderStatus: order.orderStatus },
    nextStatus,
  })
}
