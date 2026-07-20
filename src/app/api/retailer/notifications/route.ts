import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Notification } from "@/lib/db/models/notification"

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
  const read = searchParams.get("read") ?? ""
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))

  const filter: Record<string, unknown> = {
    user: session.user.id,
  }

  if (read === "true") {
    filter.read = true
  } else if (read === "false") {
    filter.read = false
  }

  const [notifications, total, totalUnread] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: session.user.id, read: false }),
  ])

  return NextResponse.json({
    notifications: serialize(notifications),
    total,
    page,
    totalPages: Math.ceil(total / limit),
    totalUnread,
  })
}

export async function PATCH(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()

  await connectToDatabase()

  if (body.all === true) {
    await Notification.updateMany(
      { user: session.user.id, read: false },
      { $set: { read: true } },
    )

    return NextResponse.json({ success: true, message: "All notifications marked as read" })
  }

  if (Array.isArray(body.ids) && body.ids.length > 0) {
    await Notification.updateMany(
      { _id: { $in: body.ids }, user: session.user.id },
      { $set: { read: true } },
    )

    return NextResponse.json({ success: true, message: `${body.ids.length} notifications marked as read` })
  }

  return NextResponse.json(
    { error: "Provide 'ids' array or { all: true }" },
    { status: 400 },
  )
}
