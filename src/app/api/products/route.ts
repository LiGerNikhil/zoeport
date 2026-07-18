import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { Category } from "@/lib/db/models/category"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const query = searchParams.get("search")?.trim()
  const categorySlug = searchParams.get("category")?.trim()

  await connectToDatabase()

  const filter: Record<string, unknown> = { isActive: true }

  if (query && query.length >= 2) {
    const regex = {
      $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    }
    filter.$or = [{ name: regex }, { description: regex }, { tags: regex }]
  }

  if (categorySlug) {
    const cat = await Category.findOne({ slug: categorySlug, isActive: true })
      .select("_id")
      .lean()
    if (cat) filter.category = cat._id.toString()
    else return NextResponse.json([])
  }

  if (!query && !categorySlug) {
    return NextResponse.json([])
  }

  const products = await Product.find(filter)
    .select("name slug price comparePrice images stock category unit")
    .limit(query ? 12 : 50)
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean()

  const serialized = products.map((p) => ({
    _id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    price: p.price,
    comparePrice: p.comparePrice ?? null,
    images: p.images ?? [],
    stock: p.stock,
    category: p.category?.toString() ?? null,
    unit: p.unit ?? null,
  }))

  return NextResponse.json(serialized)
}
