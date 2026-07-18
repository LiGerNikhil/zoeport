import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db/connect"
import { Category } from "@/lib/db/models/category"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const parentSlug = searchParams.get("parent")?.trim()

  await connectToDatabase()

  if (parentSlug) {
    const parent = await Category.findOne({ slug: parentSlug, isActive: true })
      .select("_id subCategories")
      .lean()

    if (!parent) return NextResponse.json([])

    const subs = (parent as any).subCategories ?? []

    const serialized = subs.map((s: any) => ({
      _id: s._id?.toString(),
      name: s.name,
      slug: s.slug,
      image: s.image ?? null,
    }))

    return NextResponse.json(serialized)
  }

  const categories = await Category.find({ isActive: true })
    .sort({ priorityOrder: 1, order: 1 })
    .lean()

  const serialized = categories.map((c) => ({
    _id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    image: c.image ?? null,
    subCategories: (c as any).subCategories ?? [],
    priorityOrder: (c as any).priorityOrder ?? 0,
  }))

  return NextResponse.json(serialized)
}
