import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"
import { Product } from "@/lib/db/models/product"
import { User } from "@/lib/db/models/user"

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
  const search = searchParams.get("search") ?? ""
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))

  const retailerProductIds = await Product.find({ retailer: session.user.id })
    .select("_id")
    .lean()
    .then((products) => products.map((p) => p._id))

  if (retailerProductIds.length === 0) {
    return NextResponse.json({ customers: [], total: 0, page: 1, totalPages: 0 })
  }

  const pipeline: any[] = [
    {
      $match: {
        $or: [
          { "items.product": { $in: retailerProductIds } },
          { "retailerItems.retailer": session.user.id },
        ],
      },
    },
    { $unwind: "$items" },
    {
      $match: {
        "items.product": { $in: retailerProductIds },
      },
    },
    {
      $group: {
        _id: "$user",
        totalOrders: { $sum: 1 },
        totalSpend: {
          $sum: { $multiply: ["$items.price", "$items.quantity"] },
        },
        lastOrder: { $max: "$createdAt" },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
  ]

  if (search) {
    pipeline.push({
      $match: {
        $or: [
          { "user.name": { $regex: search, $options: "i" } },
          { "user.email": { $regex: search, $options: "i" } },
        ],
      },
    })
  }

  pipeline.push({ $sort: { lastOrder: -1 } })

  const countPipeline = [...pipeline]
  countPipeline.push({ $count: "count" })
  pipeline.push({ $skip: (page - 1) * limit }, { $limit: limit })

  const [customers, countResult] = await Promise.all([
    Order.aggregate(pipeline),
    Order.aggregate(countPipeline),
  ])

  const total = countResult[0]?.count ?? 0

  return NextResponse.json({
    customers: serialize(customers).map((c: any) => ({
      _id: c._id,
      name: c.user?.name ?? "Unknown",
      email: c.user?.email ?? "",
      phone: c.user?.phone ?? null,
      totalOrders: c.totalOrders,
      lastOrder: c.lastOrder,
      totalSpend: Math.round(c.totalSpend * 100) / 100,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}
