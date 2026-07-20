import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { action, productIds } = body as {
    action: "delete" | "archive" | "approve" | "reject"
    productIds: string[]
  }

  if (!action || !Array.isArray(productIds) || productIds.length === 0) {
    return NextResponse.json(
      { error: "action and productIds array required" },
      { status: 400 },
    )
  }

  const validActions = ["delete", "archive", "approve", "reject"]
  if (!validActions.includes(action)) {
    return NextResponse.json(
      { error: "Invalid action. Must be one of: delete, archive, approve, reject" },
      { status: 400 },
    )
  }

  await connectToDatabase()

  const ownershipFilter = {
    _id: { $in: productIds },
    retailer: session.user.id,
  }

  let modifiedCount = 0

  switch (action) {
    case "delete": {
      const result = await Product.deleteMany(ownershipFilter)
      modifiedCount = result.deletedCount
      break
    }
    case "archive": {
      const result = await Product.updateMany(ownershipFilter, {
        $set: { isActive: false },
      })
      modifiedCount = result.modifiedCount
      break
    }
    case "approve": {
      const result = await Product.updateMany(ownershipFilter, {
        $set: { approvalStatus: "approved" },
      })
      modifiedCount = result.modifiedCount
      break
    }
    case "reject": {
      const result = await Product.updateMany(ownershipFilter, {
        $set: { approvalStatus: "rejected" },
      })
      modifiedCount = result.modifiedCount
      break
    }
  }

  return NextResponse.json({
    success: true,
    action,
    modifiedCount,
  })
}
