import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { RetailerEarning } from "@/lib/db/models/retailer-earning"
import { Retailer } from "@/lib/db/models/retailer"
import { RetailerPayout } from "@/lib/db/models/retailer-payout"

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
  const status = searchParams.get("status") ?? ""
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))

  const filter: Record<string, unknown> = {
    retailer: session.user.id,
  }

  if (status) {
    filter.status = status
  }

  const [
    earnings,
    total,
    totalsAgg,
    settledAgg,
    cancelledAgg,
    retailerDoc,
  ] = await Promise.all([
    RetailerEarning.find(filter)
      .populate("order", "orderNumber")
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    RetailerEarning.countDocuments(filter),
    RetailerEarning.aggregate([
      { $match: { retailer: session.user.id, status: "pending" } },
      { $group: { _id: null, total: { $sum: "$netEarning" } } },
    ]),
    RetailerEarning.aggregate([
      { $match: { retailer: session.user.id, status: "settled" } },
      { $group: { _id: null, total: { $sum: "$netEarning" } } },
    ]),
    RetailerEarning.aggregate([
      { $match: { retailer: session.user.id, status: "cancelled" } },
      { $group: { _id: null, total: { $sum: "$netEarning" } } },
    ]),
    Retailer.findOne({ user: session.user.id }).select("walletBalance").lean(),
  ])

  const totalEarningsAgg = await RetailerEarning.aggregate([
    { $match: { retailer: session.user.id } },
    { $group: { _id: null, total: { $sum: "$netEarning" } } },
  ])

  return NextResponse.json({
    earnings: serialize(earnings),
    total,
    page,
    totalPages: Math.ceil(total / limit),
    totals: {
      totalEarnings: totalEarningsAgg[0]?.total ?? 0,
      pendingAmount: totalsAgg[0]?.total ?? 0,
      settledAmount: settledAgg[0]?.total ?? 0,
      cancelledAmount: cancelledAgg[0]?.total ?? 0,
      walletBalance: retailerDoc?.walletBalance ?? 0,
    },
  })
}
