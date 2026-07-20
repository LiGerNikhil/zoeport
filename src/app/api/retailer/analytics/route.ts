import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { Order } from "@/lib/db/models/order"
import { RetailerEarning } from "@/lib/db/models/retailer-earning"

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const userId = session.user.id
  const now = new Date()
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)

  const retailerProductIds = await Product.find({ retailer: userId })
    .select("_id")
    .lean()
    .then((products) => products.map((p) => p._id))

  const matchStage = retailerProductIds.length > 0
    ? {
        $match: {
          $or: [
            { "items.product": { $in: retailerProductIds } },
            { "retailerItems.retailer": userId },
          ],
        },
      }
    : { $match: { _id: null } }

  const [
    productStats,
    orderStats,
    thisMonthEarnings,
    lastMonthEarnings,
    monthlyRevenueRaw,
    topProducts,
    customerGrowthRaw,
  ] = await Promise.all([
    Product.aggregate([
      { $match: { retailer: userId } },
      {
        $group: {
          _id: "$approvalStatus",
          count: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      matchStage,
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
    ]),
    RetailerEarning.aggregate([
      { $match: { retailer: userId, status: "settled", createdAt: { $gte: thisMonthStart } } },
      { $group: { _id: null, total: { $sum: "$netEarning" } } },
    ]),
    RetailerEarning.aggregate([
      {
        $match: {
          retailer: userId,
          status: "settled",
          createdAt: { $gte: lastMonthStart, $lt: thisMonthStart },
        },
      },
      { $group: { _id: null, total: { $sum: "$netEarning" } } },
    ]),
    RetailerEarning.aggregate([
      {
        $match: {
          retailer: userId,
          status: "settled",
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$netEarning" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Order.aggregate([
      matchStage,
      { $unwind: "$items" },
      {
        $match: {
          "items.product": { $in: retailerProductIds },
        },
      },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.name" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          orders: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([
      matchStage,
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          customers: { $addToSet: "$user" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          customers: { $size: "$customers" },
        },
      },
    ]),
  ])

  const productCounts: Record<string, number> = {}
  for (const s of productStats) {
    productCounts[s._id] = s.count
  }
  const totalProducts = Object.values(productCounts).reduce((a, b) => a + b, 0)

  const orderCounts: Record<string, number> = {}
  for (const s of orderStats) {
    orderCounts[s._id] = s.count
  }
  const totalOrders = Object.values(orderCounts).reduce((a, b) => a + b, 0)

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

  const monthlyRevenue = monthlyRevenueRaw.map((m: any) => ({
    month: monthNames[m._id.month - 1],
    revenue: m.revenue,
  }))

  const thisMonthRevenue = thisMonthEarnings[0]?.total ?? 0
  const lastMonthRevenue = lastMonthEarnings[0]?.total ?? 0
  const totalRevenue = monthlyRevenueRaw.reduce((sum: number, m: any) => sum + m.revenue, 0)
  const growth = lastMonthRevenue > 0
    ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
    : thisMonthRevenue > 0 ? 100 : 0

  const customerGrowth = customerGrowthRaw.map((m: any) => ({
    month: monthNames[m.month - 1],
    customers: m.customers,
  }))

  return NextResponse.json({
    revenue: {
      total: totalRevenue,
      thisMonth: thisMonthRevenue,
      lastMonth: lastMonthRevenue,
      growth: Math.round(growth * 10) / 10,
    },
    orders: {
      total: totalOrders,
      delivered: orderCounts.delivered ?? 0,
      pending: orderCounts.pending ?? 0,
      cancelled: orderCounts.cancelled ?? 0,
    },
    products: {
      total: totalProducts,
      active: productCounts.approved ?? 0,
      pendingApproval: productCounts.pending ?? 0,
      rejected: productCounts.rejected ?? 0,
    },
    monthlyRevenue,
    topProducts,
    customerGrowth,
  })
}
