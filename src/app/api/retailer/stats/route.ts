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
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const retailerProductIds = await Product.find({ retailer: userId })
    .select("_id")
    .lean()
    .then((products) => products.map((p) => p._id))

  const [
    totalProducts,
    activeProducts,
    outOfStock,
    pendingApproval,
    todayOrders,
    monthlyEarnings,
    totalEarningsResult,
    customerAgg,
    ratingAgg,
  ] = await Promise.all([
    Product.countDocuments({ retailer: userId }),
    Product.countDocuments({ retailer: userId, isActive: true }),
    Product.countDocuments({ retailer: userId, stock: 0, isActive: true }),
    Product.countDocuments({ retailer: userId, approvalStatus: "pending", isActive: true }),
    retailerProductIds.length > 0
      ? Order.countDocuments({
          $or: [
            { "items.product": { $in: retailerProductIds } },
            { "retailerItems.retailer": userId },
          ],
          createdAt: { $gte: todayStart },
        })
      : Promise.resolve(0),
    RetailerEarning.aggregate([
      { $match: { retailer: userId, status: "settled", createdAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$netEarning" } } },
    ]),
    RetailerEarning.aggregate([
      { $match: { retailer: userId } },
      { $group: { _id: null, total: { $sum: "$netEarning" } } },
    ]),
    retailerProductIds.length > 0
      ? Order.aggregate([
          {
            $match: {
              $or: [
                { "items.product": { $in: retailerProductIds } },
                { "retailerItems.retailer": userId },
              ],
              orderStatus: { $ne: "cancelled" },
            },
          },
          { $group: { _id: "$user" } },
          { $count: "count" },
        ])
      : Promise.resolve([]),
    Product.aggregate([
      { $match: { retailer: userId, averageRating: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: "$averageRating" } } },
    ]),
  ])

  const monthlyRevenue = monthlyEarnings[0]?.total ?? 0
  const totalEarnings = totalEarningsResult[0]?.total ?? 0
  const totalCustomers = customerAgg[0]?.count ?? 0
  const averageRating = ratingAgg[0]?.avg ?? 0

  return NextResponse.json({
    totalProducts,
    activeProducts,
    outOfStock,
    pendingApproval,
    todayOrders,
    monthlyRevenue,
    totalEarnings,
    totalCustomers,
    averageRating: Math.round(averageRating * 10) / 10,
    conversionRate: 0,
  })
}
