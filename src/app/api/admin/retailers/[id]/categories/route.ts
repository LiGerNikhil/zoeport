import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { RetailerCategory } from "@/lib/db/models/retailer-category"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function POST(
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
  const { categoryId, status } = body

  if (!categoryId || !["approved", "rejected"].includes(status)) {
    return NextResponse.json(
      { error: "categoryId and valid status (approved/rejected) are required" },
      { status: 400 },
    )
  }

  const update: Record<string, unknown> = {
    status,
  }
  if (status === "approved") {
    update.approvedAt = new Date()
    update.approvedBy = session.user.id
  }

  const record = await RetailerCategory.findOneAndUpdate(
    { retailer: id, category: categoryId },
    { $set: update },
    { new: true },
  )
    .populate("category", "name slug")
    .populate("approvedBy", "name")
    .lean()

  if (!record) {
    return NextResponse.json({ error: "RetailerCategory not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true, record: serialize(record) })
}
