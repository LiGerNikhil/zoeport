import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"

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

  const product = await Product.findById(id).populate("category", "name slug").lean()
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json(serialize(product))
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

  await connectToDatabase()

  const allowed = [
    "name", "description", "unit", "category", "images",
    "price", "comparePrice", "sku", "stock", "isActive", "isFeatured", "tags",
  ]
  const update: Record<string, unknown> = {}
  for (const key of allowed) {
    if (body[key] !== undefined) {
      update[key] = body[key]
    }
  }

  if (body.name && body.name !== (await Product.findById(id).select("name").lean())?.name) {
    const newSlug = body.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-")
    const existing = await Product.findOne({ slug: newSlug, _id: { $ne: id } })
    update.slug = existing ? newSlug + "-" + Date.now().toString(36) : newSlug
  }

  const product = await Product.findByIdAndUpdate(id, { $set: update }, { new: true }).lean()
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true, product: serialize(product) })
}
