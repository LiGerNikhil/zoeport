import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { InventoryLog } from "@/lib/db/models/inventory-log"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .replace(/^-|-$/g, "")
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

  const product = await Product.findOne({ _id: id, retailer: session.user.id })
    .populate("category", "name slug")
    .populate("subCategory", "name slug")
    .lean()

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json(serialize(product))
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json()

  await connectToDatabase()

  const product = await Product.findOne({ _id: id, retailer: session.user.id })
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const protectedFields = ["approvalStatus", "visibility"]
  for (const field of protectedFields) {
    if (body[field] !== undefined) {
      return NextResponse.json(
        { error: `Cannot update ${field} directly` },
        { status: 400 },
      )
    }
  }

  const allowed = [
    "name", "description", "shortDescription", "unit", "category", "subCategory",
    "images", "price", "comparePrice", "costPrice", "discount", "tax", "commission",
    "sku", "barcode", "stock", "lowStockThreshold", "weight", "dimensions", "tags",
    "brand", "variants", "deliveryTime", "shippingCost", "codAvailable",
    "seoTitle", "seoDescription", "seoKeywords", "isFeatured",
  ]

  if (body.discount !== undefined && (body.discount < 0 || body.discount > 100)) {
    return NextResponse.json({ error: "Discount must be between 0 and 100" }, { status: 400 })
  }

  if (body.stock !== undefined && body.stock < 0) {
    return NextResponse.json({ error: "Stock cannot be negative" }, { status: 400 })
  }

  const update: Record<string, unknown> = {}
  const previousStock = product.stock

  for (const key of allowed) {
    if (body[key] !== undefined) {
      update[key] = body[key]
    }
  }

  if (body.name && body.name !== product.name) {
    let newSlug = slugify(body.name)
    let baseSlug = newSlug
    let slugSuffix = 0
    while (await Product.findOne({ slug: newSlug, _id: { $ne: id } }).lean()) {
      slugSuffix++
      newSlug = `${baseSlug}-${slugSuffix}`
    }
    update.slug = newSlug
  }

  const updated = await Product.findByIdAndUpdate(id, { $set: update }, { new: true })
    .populate("category", "name slug")
    .populate("subCategory", "name slug")
    .lean()

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  if (body.stock !== undefined && body.stock !== previousStock) {
    await InventoryLog.create({
      product: id,
      retailer: session.user.id,
      previousQuantity: previousStock,
      newQuantity: body.stock,
      change: body.stock - previousStock,
      action: body.stock > previousStock ? "restock" : "adjustment",
      notes: body.notes ?? "Stock updated via product edit",
      createdBy: session.user.id,
    })
  }

  return NextResponse.json({ success: true, product: serialize(updated) })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const { searchParams } = new URL(req.url)
  const permanent = searchParams.get("permanent") === "true"

  await connectToDatabase()

  if (permanent) {
    const product = await Product.findOneAndDelete({
      _id: id,
      retailer: session.user.id,
    })

    if (!product) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  }

  const product = await Product.findOneAndUpdate(
    { _id: id, retailer: session.user.id },
    { $set: { isActive: false } },
    { new: true },
  )

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
