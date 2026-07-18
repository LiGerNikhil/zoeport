import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { User } from "@/lib/db/models/user"
import { Order } from "@/lib/db/models/order"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") ?? ""
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10)))
  const role = searchParams.get("role") ?? ""

  const filter: Record<string, unknown> = {}
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ]
  }
  if (role && ["customer", "admin"].includes(role)) {
    filter.role = role
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ])

  const userIds = users.map((u: any) => u._id)
  const orderCounts = await Order.aggregate([
    { $match: { user: { $in: userIds } } },
    { $group: { _id: "$user", count: { $sum: 1 }, totalSpent: { $sum: "$total" } } },
  ])
  const orderMap: Record<string, { count: number; totalSpent: number }> = {}
  for (const oc of orderCounts) {
    orderMap[oc._id.toString()] = { count: oc.count, totalSpent: oc.totalSpent }
  }

  const serialized = serialize(users).map((u: any) => ({
    _id: u._id,
    name: u.name,
    email: u.email,
    phone: u.phone ?? "",
    role: u.role,
    isActive: u.isActive,
    addressCount: (u.addresses ?? []).length,
    orderCount: orderMap[u._id]?.count ?? 0,
    totalSpent: orderMap[u._id]?.totalSpent ?? 0,
    createdAt: u.createdAt,
  }))

  return NextResponse.json({
    users: serialized,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()
  const body = await req.json()
  const { name, email, phone, role } = body

  if (!name || !email) {
    return NextResponse.json({ error: "Name and email required" }, { status: 400 })
  }

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 })
  }

  const bcrypt = require("bcryptjs")
  const hashed = await bcrypt.hash("changeme123", 10)

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone: phone ?? "",
    password: hashed,
    role: role ?? "customer",
    isActive: true,
  })

  return NextResponse.json({
    success: true,
    user: { _id: user._id.toString(), name: user.name, email: user.email, role: user.role },
  })
}
