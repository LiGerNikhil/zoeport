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

  const category = await Category.findById(id).lean()
  if (!category) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const c: any = category
  return NextResponse.json({
    _id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    description: c.description ?? "",
    image: c.image ?? null,
    isActive: c.isActive,
    priorityOrder: c.priorityOrder ?? 0,
    subCategories: (c.subCategories ?? []).map((s: any) => ({
      _id: s._id?.toString(),
      name: s.name,
      slug: s.slug,
      image: s.image ?? null,
    })),
  })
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

  const update: Record<string, unknown> = {}

  if (body.name !== undefined) {
    update.name = body.name
    let slug = slugify(body.name)
    const existing = await Category.findOne({ slug, _id: { $ne: id } })
    if (existing) slug = slug + "-" + Date.now().toString(36)
    update.slug = slug
  }

  if (body.description !== undefined) update.description = body.description
  if (body.image !== undefined) update.image = body.image
  if (body.isActive !== undefined) update.isActive = body.isActive
  if (body.priorityOrder !== undefined) update.priorityOrder = body.priorityOrder

  if (body.subCategories !== undefined) {
    update.subCategories = body.subCategories.map((s: any) => ({
      name: s.name,
      slug: s.slug || slugify(s.name),
      image: s.image ?? null,
    }))
  }

  const category = await Category.findByIdAndUpdate(id, { $set: update }, { new: true }).lean()
  if (!category) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  await connectToDatabase()

  const category = await Category.findByIdAndDelete(id)
  if (!category) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
