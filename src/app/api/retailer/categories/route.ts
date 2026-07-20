import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Retailer } from "@/lib/db/models/retailer"
import { RetailerCategory } from "@/lib/db/models/retailer-category"
import { Category } from "@/lib/db/models/category"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const retailer = await Retailer.findOne({ user: session.user.id }).lean()
  if (!retailer) {
    return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 })
  }

  const retailerCategories = await RetailerCategory.find({
    retailer: retailer._id,
    status: "approved",
  })
    .populate("category")
    .sort({ requestedAt: -1 })
    .lean()

  const serialized = serialize(retailerCategories).map((rc: any) => ({
    _id: rc._id,
    category: rc.category
      ? {
          _id: rc.category._id,
          name: rc.category.name,
          slug: rc.category.slug,
          image: rc.category.image ?? null,
        }
      : null,
    status: rc.status,
    requestedAt: rc.requestedAt,
    approvedAt: rc.approvedAt ?? null,
  }))

  return NextResponse.json(serialized)
}

export async function PATCH(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { categoryIds } = body as { categoryIds: string[] }

  if (!Array.isArray(categoryIds) || categoryIds.length === 0) {
    return NextResponse.json({ error: "categoryIds must be a non-empty array" }, { status: 400 })
  }

  await connectToDatabase()

  const retailer = await Retailer.findOne({ user: session.user.id }).lean()
  if (!retailer) {
    return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 })
  }

  const existing = await RetailerCategory.find({
    retailer: retailer._id,
    category: { $in: categoryIds },
  }).lean()

  const existingCategoryIds = new Set(existing.map((rc: any) => rc.category.toString()))
  const newCategoryIds = categoryIds.filter((id) => !existingCategoryIds.has(id))

  if (newCategoryIds.length > 0) {
    const docs = newCategoryIds.map((categoryId) => ({
      retailer: retailer._id,
      category: categoryId,
      status: "pending" as const,
      requestedAt: new Date(),
    }))

    await RetailerCategory.insertMany(docs)
  }

  const updated = await RetailerCategory.find({ retailer: retailer._id })
    .populate("category")
    .sort({ requestedAt: -1 })
    .lean()

  const serialized = serialize(updated).map((rc: any) => ({
    _id: rc._id,
    category: rc.category
      ? {
          _id: rc.category._id,
          name: rc.category.name,
          slug: rc.category.slug,
          image: rc.category.image ?? null,
        }
      : null,
    status: rc.status,
    requestedAt: rc.requestedAt,
    approvedAt: rc.approvedAt ?? null,
  }))

  return NextResponse.json(serialized)
}
