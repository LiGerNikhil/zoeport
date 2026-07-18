import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

const STATUS_ORDER = ["confirmed", "processing", "shipped", "delivered"]

const KANBAN_COLUMNS = [
  { key: "confirmed", label: "Placed" },
  { key: "processing", label: "Packing" },
  { key: "shipped", label: "Dispatched" },
  { key: "delivered", label: "Delivered" },
]

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("user", "name email")
    .lean()

  const serialized = orders.map((o: any) => ({
    _id: o._id.toString(),
    orderNumber: o.orderNumber,
    orderStatus: o.orderStatus,
    paymentStatus: o.paymentStatus,
    itemCount: (o.items ?? []).length,
    total: o.total,
    user: o.user
      ? { _id: o.user._id.toString(), name: o.user.name, email: o.user.email }
      : null,
    deliverySlot: o.deliverySlot
      ? { date: o.deliverySlot.date, time: o.deliverySlot.time }
      : null,
    createdAt: o.createdAt,
  }))

  const columns = KANBAN_COLUMNS.map((col) => ({
    ...col,
    orders: serialized.filter((o: any) => o.orderStatus === col.key),
  }))

  return NextResponse.json({ columns, total: serialized.length })
}
