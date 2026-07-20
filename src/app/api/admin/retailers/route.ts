import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Retailer } from "@/lib/db/models/retailer"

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
  const status = searchParams.get("status") ?? ""
  const category = searchParams.get("category") ?? ""

  const filter: Record<string, unknown> = {}
  if (status && ["pending", "under_review", "approved", "rejected", "suspended"].includes(status)) {
    filter.status = status
  }
  if (category) {
    filter.categories = { $in: [category] }
  }
  if (search) {
    const userMatches = await (await import("@/lib/db/models/user")).User.find({
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    })
      .select("_id")
      .lean()
    const userIds = userMatches.map((u: any) => u._id)

    filter.$or = [
      { businessName: { $regex: search, $options: "i" } },
      { gstNumber: { $regex: search, $options: "i" } },
      { panNumber: { $regex: search, $options: "i" } },
      { user: { $in: userIds } },
    ]
  }

  const [retailers, total] = await Promise.all([
    Retailer.find(filter)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Retailer.countDocuments(filter),
  ])

  const counts = await Retailer.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ])
  const statusCounts: Record<string, number> = {}
  for (const c of counts) {
    statusCounts[c._id] = c.count
  }

  const [aggregateStats] = await Retailer.aggregate([
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$totalRevenue" },
        totalProducts: { $sum: "$totalProducts" },
      },
    },
  ])

  const serialized = serialize(retailers).map((r: any) => ({
    _id: r._id,
    businessName: r.businessName,
    gstNumber: r.gstNumber,
    panNumber: r.panNumber,
    status: r.status,
    city: r.city,
    state: r.state,
    commissionRate: r.commissionRate ?? 10,
    totalProducts: r.totalProducts ?? 0,
    totalRevenue: r.totalRevenue ?? 0,
    createdAt: r.createdAt,
    user: r.user
      ? {
          _id: r.user._id,
          name: r.user.name,
          email: r.user.email,
          phone: r.user.phone ?? "",
        }
      : null,
  }))

  return NextResponse.json({
    items: serialized,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    statusCounts,
    aggregate: {
      totalRevenue: aggregateStats?.totalRevenue ?? 0,
      totalProducts: aggregateStats?.totalProducts ?? 0,
    },
  })
}

export async function POST() {
  return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 })
}
