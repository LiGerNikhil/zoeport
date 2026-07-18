import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Banner } from "@/lib/db/models/banner"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const banners = await Banner.find().sort({ order: 1, createdAt: -1 }).lean()

  const serialized = banners.map((b: any) => ({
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
    createdAt: b.createdAt,
  }))

  return NextResponse.json({ banners: serialized })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { title, subtitle, image, targetType, targetSlug, link, isActive, order } = body

  if (!title || !image) {
    return NextResponse.json({ error: "Title and image are required" }, { status: 400 })
  }

  await connectToDatabase()

  const banner = await Banner.create({
    title,
    subtitle: subtitle ?? "",
    image,
    targetType: targetType ?? "none",
    targetSlug: targetSlug ?? "",
    link: link ?? "",
    isActive: isActive ?? true,
    order: order ?? 0,
  })

  return NextResponse.json({
    success: true,
    banner: { _id: banner._id.toString() },
  })
}
