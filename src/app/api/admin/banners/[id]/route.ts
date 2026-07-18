import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Banner } from "@/lib/db/models/banner"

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

  const banner = await Banner.findById(id).lean()
  if (!banner) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const b: any = banner
  return NextResponse.json({
    _id: b._id.toString(),
    title: b.title,
    subtitle: b.subtitle ?? "",
    image: b.image,
    targetType: b.targetType ?? "none",
    targetSlug: b.targetSlug ?? "",
    link: b.link ?? "",
    isActive: b.isActive,
    order: b.order,
    startDate: b.startDate ?? null,
    endDate: b.endDate ?? null,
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

  const allowed = [
    "title", "subtitle", "image", "targetType", "targetSlug",
    "link", "isActive", "order", "startDate", "endDate",
  ]
  const update: Record<string, unknown> = {}
  for (const key of allowed) {
    if (body[key] !== undefined) {
      update[key] = body[key]
    }
  }

  const banner = await Banner.findByIdAndUpdate(id, { $set: update }, { new: true }).lean()
  if (!banner) return NextResponse.json({ error: "Not found" }, { status: 404 })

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

  const banner = await Banner.findByIdAndDelete(id)
  if (!banner) return NextResponse.json({ error: "Not found" }, { status: 404 })

  return NextResponse.json({ success: true })
}
