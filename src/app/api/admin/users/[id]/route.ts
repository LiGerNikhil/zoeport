import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { User } from "@/lib/db/models/user"
import { Order } from "@/lib/db/models/order"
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

  await connectToDatabase()
  const { id } = await params

  const user = await User.findById(id).select("-password").populate("wishlist").lean()
  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const orders = await Order.find({ user: id })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate("items.productId", "name price images")
    .lean()

  return NextResponse.json({
    user: {
      _id: (user as any)._id.toString(),
      name: (user as any).name,
      email: (user as any).email,
      phone: (user as any).phone ?? "",
      role: (user as any).role,
      isActive: (user as any).isActive,
      createdAt: (user as any).createdAt,
      wishlist: serialize((user as any).wishlist ?? []),
      addressCount: ((user as any).addresses ?? []).length,
    },
    orders: serialize(orders).map((o: any) => ({
      _id: o._id,
      orderNumber: o.orderNumber,
      orderStatus: o.orderStatus,
      total: o.total,
      itemCount: (o.items ?? []).length,
      createdAt: o.createdAt,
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

  await connectToDatabase()
  const { id } = await params
  const body = await req.json()
  const { name, phone, role, isActive } = body

  const update: Record<string, unknown> = {}
  if (name !== undefined) update.name = name
  if (phone !== undefined) update.phone = phone
  if (role !== undefined && ["customer", "admin"].includes(role)) update.role = role
  if (isActive !== undefined) update.isActive = isActive

  const user = await User.findByIdAndUpdate(id, { $set: update }, { new: true })
    .select("-password")
    .lean()

  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    user: {
      _id: (user as any)._id.toString(),
      name: (user as any).name,
      email: (user as any).email,
      role: (user as any).role,
      isActive: (user as any).isActive,
    },
  })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()
  const { id } = await params

  if (id === session.user.id) {
    return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 })
  }

  const user = await User.findByIdAndDelete(id)
  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
