import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Order } from "@/lib/db/models/order"

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const stats = await Order.aggregate([
    { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
  ])

  const counts: Record<string, number> = {}
  for (const s of stats) {
    counts[s._id] = s.count
  }

  const newOrders = (counts.pending ?? 0) + (counts.confirmed ?? 0)

  return NextResponse.json({
    counts,
    newOrders,
    total: Object.values(counts).reduce((a, b) => a + b, 0),
  })
}
