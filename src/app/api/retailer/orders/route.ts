import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"
import { Product } from "@/lib/db/models/product"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status") ?? "all"
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))

  const retailerProductIds = await Product.find({ retailer: session.user.id })
    .select("_id")
    .lean()
    .then((products) => products.map((p) => p._id))

  if (retailerProductIds.length === 0) {
    return NextResponse.json({ orders: [], total: 0, page: 1, totalPages: 0 })
  }

  const filter: Record<string, unknown> = {
    $or: [
      { "items.product": { $in: retailerProductIds } },
      { "retailerItems.retailer": session.user.id },
    ],
  }

  if (status !== "all") {
    filter.orderStatus = status
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email")
      .lean(),
    Order.countDocuments(filter),
  ])

  const serialized = serialize(orders).map((order: any) => {
    const retailerEntry = (order.retailerItems ?? []).find(
      (ri: any) => ri.retailer?.toString() === session.user.id,
    )

    const filteredItems = (order.items ?? []).filter((item: any) =>
      retailerProductIds.some((pid) => pid.toString() === item.product?.toString()),
    )

    return {
      _id: order._id,
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      items: filteredItems.map((item: any) => ({
        _id: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image ?? null,
      })),
      retailerItems: retailerEntry
        ? {
            subtotal: retailerEntry.subtotal,
            status: retailerEntry.status,
            items: retailerEntry.items,
          }
        : null,
      total: order.total,
      user: order.user
        ? { _id: order.user._id, name: order.user.name, email: order.user.email }
        : null,
      deliverySlot: order.deliverySlot ?? null,
      createdAt: order.createdAt,
    }
  })

  return NextResponse.json({
    orders: serialized,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}
