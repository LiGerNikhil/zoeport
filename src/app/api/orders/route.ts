import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { Order } from "@/lib/db/models/order"

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await connectToDatabase()

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(20, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10)))

  const [orders, total] = await Promise.all([
    Order.find({ user: session.user.id })
      .select("orderNumber orderStatus paymentStatus items total deliverySlot createdAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments({ user: session.user.id }),
  ])

  return NextResponse.json({
    orders: orders.map((o) => ({
      _id: o._id.toString(),
      orderNumber: o.orderNumber,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      itemCount: (o.items ?? []).length,
      total: o.total,
      deliverySlot: o.deliverySlot
        ? { date: (o.deliverySlot as any).date, time: (o.deliverySlot as any).time }
        : null,
      createdAt: o.createdAt,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const { items, shippingAddress, deliverySlot, paymentMethod } = body

  if (!items?.length || !shippingAddress) {
    return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
  }

  await connectToDatabase()

  /* ── Stock validation (skips virtual/API products prefixed with "api-") ── */
  const productIds = items
    .map((i: { productId: string }) => i.productId)
    .filter((id: string) => !id.startsWith("api-"))
  const products = await Product.find({ _id: { $in: productIds }, isActive: true }).lean()

  const failedItems: { name: string; requested: number; available: number }[] = []

  for (const item of items) {
    if (item.productId.startsWith("api-")) continue
    const product = products.find((p) => p._id.toString() === item.productId)
    if (!product) {
      failedItems.push({ name: item.name, requested: item.quantity, available: 0 })
    } else if (product.stock < item.quantity) {
      failedItems.push({ name: product.name, requested: item.quantity, available: product.stock })
    }
  }

  if (failedItems.length > 0) {
    return NextResponse.json({ success: false, error: "Stock insufficient", failedItems }, { status: 409 })
  }

  /* ── Decrement stock (MongoDB products only) ── */
  for (const item of items) {
    if (item.productId.startsWith("api-")) continue
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: -item.quantity } })
  }

  /* ── Create order ── */
  const subtotal = items.reduce((s: number, i: { price: number; quantity: number }) => s + i.price * i.quantity, 0)
  const tax = +(subtotal * 0.08).toFixed(2)
  const shipping = subtotal >= 50 ? 0 : 5
  const total = +(subtotal + tax + shipping).toFixed(2)

  const orderNumber = "ORD-" + Date.now().toString(36).toUpperCase()

  const order = await Order.create({
    orderNumber,
    user: session.user.id,
    items: items.map((i: { productId: string; name: string; price: number; quantity: number; image?: string }) => ({
      product: i.productId,
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      image: i.image ?? null,
    })),
    shippingAddress,
    deliverySlot: deliverySlot ?? null,
    paymentMethod: paymentMethod ?? "cod",
    paymentStatus: "pending",
    orderStatus: "confirmed",
    subtotal,
    tax,
    shipping,
    total,
  })

  return NextResponse.json({
    success: true,
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
  })
}
