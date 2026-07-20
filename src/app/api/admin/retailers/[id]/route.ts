import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Retailer } from "@/lib/db/models/retailer"
import { RetailerCategory } from "@/lib/db/models/retailer-category"
import { RetailerEarning } from "@/lib/db/models/retailer-earning"
import { RetailerPayout } from "@/lib/db/models/retailer-payout"
import { User } from "@/lib/db/models/user"
import { Product } from "@/lib/db/models/product"
import { Order } from "@/lib/db/models/order"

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

  const retailer = await Retailer.findById(id)
    .populate("user", "name email phone role isActive createdAt")
    .populate("categories", "name slug")
    .lean()

  if (!retailer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const userId = (retailer as any).user?._id ?? (retailer as any).user

  const [
    productCount,
    orderCount,
    totalRevenue,
    retailerCategories,
    categoryStatusCounts,
    earningsStats,
    payoutStats,
    recentProducts,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments({ retailer: userId }),
    Order.countDocuments({ retailer: userId }),
    Order.aggregate([
      { $match: { retailer: userId } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    RetailerCategory.find({ retailer: id })
      .populate("category", "name slug")
      .populate("approvedBy", "name")
      .sort({ createdAt: -1 })
      .lean(),
    RetailerCategory.aggregate([
      { $match: { retailer: (retailer as any)._id } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RetailerEarning.aggregate([
      { $match: { retailer: userId } },
      {
        $group: {
          _id: "$status",
          total: { $sum: "$netEarning" },
          count: { $sum: 1 },
        },
      },
    ]),
    RetailerPayout.aggregate([
      { $match: { retailer: userId } },
      {
        $group: {
          _id: "$status",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),
    Product.find({ retailer: userId })
      .select("name slug price stock isActive approvalStatus images createdAt")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Order.find({ "retailerItems.retailer": userId })
      .select("orderNumber orderStatus paymentStatus total createdAt retailerItems")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ])

  const catStatusMap: Record<string, number> = {}
  for (const c of categoryStatusCounts) {
    catStatusMap[c._id] = c.count
  }

  const earningStatsMap: Record<string, { total: number; count: number }> = {}
  for (const e of earningsStats) {
    earningStatsMap[e._id] = { total: e.total, count: e.count }
  }

  const payoutStatsMap: Record<string, { total: number; count: number }> = {}
  for (const p of payoutStats) {
    payoutStatsMap[p._id] = { total: p.total, count: p.count }
  }

  return NextResponse.json({
    retailer: {
      ...serialize(retailer),
      productCount,
      orderCount,
      totalRevenue: totalRevenue[0]?.total ?? 0,
      retailerCategories: serialize(retailerCategories),
      categoryStatusCounts: catStatusMap,
      earningsStats: earningStatsMap,
      payoutStats: payoutStatsMap,
      recentProducts: serialize(recentProducts),
      recentOrders: serialize(recentOrders),
    },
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
  const {
    status,
    remarks,
    commissionRate,
    walletBalance,
    pendingEarnings,
    settledEarnings,
    freezeProducts,
  } = body

  const allowedStatuses = ["pending", "under_review", "approved", "rejected", "suspended"]
  const update: Record<string, unknown> = {}

  if (status !== undefined) {
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }
    update.status = status
  }
  if (remarks !== undefined) update.remarks = remarks
  if (commissionRate !== undefined) {
    const rate = Number(commissionRate)
    if (isNaN(rate) || rate < 0 || rate > 100) {
      return NextResponse.json({ error: "Commission rate must be between 0 and 100" }, { status: 400 })
    }
    update.commissionRate = rate
  }
  if (walletBalance !== undefined) update.walletBalance = Number(walletBalance)
  if (pendingEarnings !== undefined) update.pendingEarnings = Number(pendingEarnings)
  if (settledEarnings !== undefined) update.settledEarnings = Number(settledEarnings)

  if (Object.keys(update).length === 0 && !freezeProducts) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 })
  }

  if (status === "approved") {
    update.approvedBy = session.user.id
    update.approvedAt = new Date()
  }

  const retailer = await Retailer.findByIdAndUpdate(id, { $set: update }, { new: true })
    .populate("user", "name email phone role")
    .lean()

  if (!retailer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  if (status === "approved") {
    const userId = (retailer as any).user?._id ?? (retailer as any).user
    await User.findByIdAndUpdate(userId, { $set: { role: "retailer" } })

    await RetailerCategory.updateMany(
      { retailer: id, status: "pending" },
      { $set: { status: "approved", approvedAt: new Date(), approvedBy: session.user.id } },
    )
  }

  if (freezeProducts) {
    const userId = (retailer as any).user?._id ?? (retailer as any).user
    await Product.updateMany({ retailer: userId }, { $set: { isActive: false } })
  }

  return NextResponse.json({ success: true, retailer: serialize(retailer) })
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

  const retailer = await Retailer.findById(id).lean()
  if (!retailer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const userId = (retailer as any).user

  await Retailer.findByIdAndDelete(id)

  const url = new URL(req.url)
  const deactivateUser = url.searchParams.get("deactivateUser") === "true"
  if (deactivateUser && userId) {
    await User.findByIdAndUpdate(userId, { $set: { role: "customer", isActive: false } })
  }

  return NextResponse.json({ success: true })
}
