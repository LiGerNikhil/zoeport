import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { InventoryLog } from "@/lib/db/models/inventory-log"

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
  const productId = searchParams.get("productId") ?? ""
  const action = searchParams.get("action") ?? ""
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))

  const filter: Record<string, unknown> = {
    retailer: session.user.id,
  }

  if (productId) {
    filter.product = productId
  }

  if (action) {
    filter.action = action
  }

  const [logs, total] = await Promise.all([
    InventoryLog.find(filter)
      .populate("product", "name sku")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    InventoryLog.countDocuments(filter),
  ])

  return NextResponse.json({
    logs: serialize(logs),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { items } = body as {
    items: Array<{
      productId: string
      quantity: number
      action: "restock" | "adjustment"
      notes?: string
    }>
  }

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "items must be a non-empty array" }, { status: 400 })
  }

  for (const item of items) {
    if (!item.productId || item.quantity === undefined || item.quantity < 0) {
      return NextResponse.json(
        { error: "Each item requires productId and non-negative quantity" },
        { status: 400 },
      )
    }
    if (!["restock", "adjustment"].includes(item.action)) {
      return NextResponse.json(
        { error: "Action must be 'restock' or 'adjustment'" },
        { status: 400 },
      )
    }
  }

  await connectToDatabase()

  const results: Array<{ productId: string; success: boolean; error?: string }> = []

  for (const item of items) {
    try {
      const product = await Product.findOne({
        _id: item.productId,
        retailer: session.user.id,
      })

      if (!product) {
        results.push({ productId: item.productId, success: false, error: "Product not found" })
        continue
      }

      const previousQuantity = product.stock
      const newQuantity = item.quantity

      await Product.findByIdAndUpdate(item.productId, {
        $set: { stock: newQuantity },
      })

      await InventoryLog.create({
        product: item.productId,
        retailer: session.user.id,
        previousQuantity,
        newQuantity,
        change: newQuantity - previousQuantity,
        action: item.action,
        notes: item.notes ?? `Bulk ${item.action} update`,
        createdBy: session.user.id,
      })

      results.push({ productId: item.productId, success: true })
    } catch (err: any) {
      results.push({ productId: item.productId, success: false, error: err.message })
    }
  }

  return NextResponse.json({ results })
}
