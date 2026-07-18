import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"
import { Product } from "@/lib/db/models/product"
import { User } from "@/lib/db/models/user"

export interface DashboardData {
  revenue: { total: number; paid: number; pending: number; avgOrderValue: number }
  orders: { total: number; active: number; byStatus: Record<string, number> }
  products: { total: number; outOfStock: number; lowStock: number }
  customers: { total: number; newThisMonth: number }
  categorySales: { name: string; sales: number; count: number }[]
  recentOrders: {
    _id: string
    orderNumber: string
    orderStatus: string
    total: number
    createdAt: Date
    itemCount: number
    userName?: string
  }[]
  recentUsers: {
    _id: string
    name: string
    email: string
    createdAt: Date
  }[]
  monthlyTrend: { month: string; revenue: number; orders: number }[]
}

export async function getDashboardData(): Promise<DashboardData> {
  await connectToDatabase()

  const now = new Date()
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const sixMonthsAgo = new Date(now)
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
  sixMonthsAgo.setDate(1)

  const [
    revenueResult,
    orderStatusCounts,
    activeOrdersCount,
    totalProducts,
    outOfStockCount,
    lowStockCount,
    totalCustomers,
    newCustomers,
    categorySalesRaw,
    recentOrdersRaw,
    recentUsersRaw,
    monthlyTrendRaw,
  ] = await Promise.all([
    /* Revenue aggregates */
    Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" } } },
      {
        $group: {
          _id: null,
          total: { $sum: "$total" },
          paid: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$total", 0] } },
          pending: { $sum: { $cond: [{ $eq: ["$paymentStatus", "pending"] }, "$total", 0] } },
          count: { $sum: 1 },
        },
      },
    ]).exec(),

    /* Order counts by status */
    Order.aggregate([
      { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
    ]).exec(),

    /* Active orders count (confirmed + processing) */
    Order.countDocuments({
      orderStatus: { $in: ["confirmed", "processing"] },
    }).exec(),

    /* Total products */
    Product.countDocuments().exec(),

    /* Out of stock */
    Product.countDocuments({ stock: 0 }).exec(),

    /* Low stock (1-5) */
    Product.countDocuments({ stock: { $gt: 0, $lte: 5 } }).exec(),

    /* Total customers */
    User.countDocuments({ role: "customer" }).exec(),

    /* New customers this month */
    User.countDocuments({
      role: "customer",
      createdAt: { $gte: firstOfMonth },
    }).exec(),

    /* Category-wise sales */
    Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "categories",
          localField: "product.category",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ["$category.name", "Uncategorized"] },
          sales: {
            $sum: { $multiply: ["$items.price", "$items.quantity"] },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { sales: -1 } },
      { $limit: 10 },
    ]).exec(),

    /* Recent orders with user info */
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name")
      .select("orderNumber orderStatus total createdAt items user")
      .lean()
      .exec(),

    /* Recent users */
    User.find({ role: "customer" })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email createdAt")
      .lean()
      .exec(),

    /* Monthly revenue trend (last 6 months) */
    Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" }, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]).exec(),
  ])

  const revenue = revenueResult[0] ?? { total: 0, paid: 0, pending: 0, count: 0 }

  const byStatus: Record<string, number> = {}
  for (const s of orderStatusCounts) {
    byStatus[s._id] = s.count
  }

  const categorySales = categorySalesRaw.map((c: any) => ({
    name: c._id,
    sales: Math.round(c.sales * 100) / 100,
    count: c.count,
  }))

  const recentOrders = recentOrdersRaw.map((o: any) => ({
    _id: o._id.toString(),
    orderNumber: o.orderNumber,
    orderStatus: o.orderStatus,
    total: o.total,
    createdAt: o.createdAt,
    itemCount: (o.items ?? []).length,
    userName: o.user?.name ?? undefined,
  }))

  const recentUsers = recentUsersRaw.map((u: any) => ({
    _id: u._id.toString(),
    name: u.name,
    email: u.email,
    createdAt: u.createdAt,
  }))

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const monthlyTrend = monthlyTrendRaw.map((m: any) => ({
    month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    revenue: Math.round(m.revenue * 100) / 100,
    orders: m.orders,
  }))

  return {
    revenue: {
      total: Math.round(revenue.total * 100) / 100,
      paid: Math.round(revenue.paid * 100) / 100,
      pending: Math.round(revenue.pending * 100) / 100,
      avgOrderValue: revenue.count > 0 ? Math.round((revenue.total / revenue.count) * 100) / 100 : 0,
    },
    orders: {
      total: orderStatusCounts.reduce((s: number, o: any) => s + o.count, 0),
      active: activeOrdersCount,
      byStatus,
    },
    products: { total: totalProducts, outOfStock: outOfStockCount, lowStock: lowStockCount },
    customers: { total: totalCustomers, newThisMonth: newCustomers },
    categorySales,
    recentOrders,
    recentUsers,
    monthlyTrend,
  }
}
