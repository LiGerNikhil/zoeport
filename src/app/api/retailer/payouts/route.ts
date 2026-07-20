import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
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
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))

  const [payouts, total] = await Promise.all([
    RetailerPayout.find({ retailer: session.user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    RetailerPayout.countDocuments({ retailer: session.user.id }),
  ])

  return NextResponse.json({
    payouts: serialize(payouts),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const body = await req.json()
  const { amount, method, upiId, bankAccount } = body

  if (!amount || typeof amount !== "number" || amount <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 })
  }

  if (!method || !["upi", "bank_transfer"].includes(method)) {
    return NextResponse.json({ error: "Invalid payout method" }, { status: 400 })
  }

  if (method === "upi" && !upiId) {
    return NextResponse.json({ error: "UPI ID is required" }, { status: 400 })
  }

  if (method === "bank_transfer") {
    if (!bankAccount?.accountNumber || !bankAccount?.ifscCode || !bankAccount?.bankName || !bankAccount?.accountHolder) {
      return NextResponse.json({ error: "All bank account fields are required" }, { status: 400 })
    }
  }

  const retailer = await Retailer.findOne({ user: session.user.id })
  if (!retailer) {
    return NextResponse.json({ error: "Retailer not found" }, { status: 404 })
  }

  if (amount > retailer.walletBalance) {
    return NextResponse.json({ error: "Amount exceeds wallet balance" }, { status: 400 })
  }

  retailer.walletBalance -= amount
  await retailer.save()

  const payout = await RetailerPayout.create({
    retailer: session.user.id,
    amount,
    method,
    upiId: method === "upi" ? upiId : undefined,
    bankAccount: method === "bank_transfer" ? bankAccount : undefined,
    status: "pending",
  })

  return NextResponse.json(serialize(payout), { status: 201 })
}
