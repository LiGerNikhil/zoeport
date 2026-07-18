import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Category } from "@/lib/db/models/category"

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .replace(/^-|-$/g, "")
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const categories = await Category.find()
    .sort({ priorityOrder: 1, order: 1 })
    .lean()

  const serialized = categories.map((c: any) => ({
    _id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    image: c.image ?? null,
    description: c.description ?? "",
    isActive: c.isActive,
    order: c.order,
    priorityOrder: c.priorityOrder ?? 0,
    subCategories: (c.subCategories ?? []).map((s: any) => ({
      _id: s._id?.toString(),
      name: s.name,
      slug: s.slug,
      image: s.image ?? null,
    })),
    createdAt: c.createdAt,
  }))

  return NextResponse.json({ categories: serialized })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { name, description, image, isActive, priorityOrder, subCategories } = body

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }

  await connectToDatabase()

  let slug = slugify(name)
  const existing = await Category.findOne({ slug })
  if (existing) {
    slug = slug + "-" + Date.now().toString(36)
  }

  const category = await Category.create({
    name,
    slug,
    description: description ?? "",
    image: image ?? null,
    isActive: isActive ?? true,
    priorityOrder: priorityOrder ?? 0,
    subCategories: (subCategories ?? []).map((s: any) => ({
      name: s.name,
      slug: slugify(s.name),
      image: s.image ?? null,
    })),
  })

  return NextResponse.json({
    success: true,
    category: { _id: category._id.toString(), slug: category.slug },
  })
}
