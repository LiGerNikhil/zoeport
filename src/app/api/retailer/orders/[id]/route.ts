import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"
import { Product } from "@/lib/db/models/product"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  await connectToDatabase()

  const retailerProductIds = await Product.find({ retailer: session.user.id })
    .select("_id")
    .lean()
    .then((products) => products.map((p) => p._id))

  const order = await Order.findOne({
    _id: id,
    $or: [
      { "items.product": { $in: retailerProductIds } },
      { "retailerItems.retailer": session.user.id },
    ],
  })
    .populate("user", "name email phone")
    .lean()

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const serialized = serialize(order)

  const filteredItems = (serialized.items ?? []).filter((item: any) =>
    retailerProductIds.some((pid) => pid.toString() === item.product?.toString()),
  )

  const retailerEntry = (serialized.retailerItems ?? []).find(
    (ri: any) => ri.retailer?.toString() === session.user.id,
  )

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
      shippingAddress: serialized.shippingAddress ?? null,
      deliverySlot: serialized.deliverySlot ?? null,
      user: serialized.user
        ? {
            _id: serialized.user._id,
            name: serialized.user.name,
            email: serialized.user.email,
            phone: serialized.user.phone ?? null,
          }
        : null,
      notes: serialized.notes ?? null,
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
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json()
  const { orderStatus } = body

  if (!orderStatus) {
    return NextResponse.json({ error: "orderStatus required" }, { status: 400 })
  }

  const allowedStatuses = ["processing"]
  if (!allowedStatuses.includes(orderStatus)) {
    return NextResponse.json(
      { error: "Retailers can only mark orders as processing/packed" },
      { status: 403 },
    )
  }

  await connectToDatabase()

  const retailerProductIds = await Product.find({ retailer: session.user.id })
    .select("_id")
    .lean()
    .then((products) => products.map((p) => p._id))

  const order = await Order.findOneAndUpdate(
    {
      _id: id,
      $or: [
        { "items.product": { $in: retailerProductIds } },
        { "retailerItems.retailer": session.user.id },
      ],
    },
    {
      $set: {
        orderStatus,
        "retailerItems.$[elem].status": orderStatus,
      },
    },
    {
      arrayFilters: [{ "elem.retailer": session.user.id }],
      new: true,
    },
  ).lean()

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    order: { _id: (order as any)._id.toString(), orderStatus: (order as any).orderStatus },
  })
}
