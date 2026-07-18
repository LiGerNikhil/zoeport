import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"

interface StoreSettings {
  storeName: string
  storeEmail: string
  storePhone: string
  deliveryFee: number
  freeDeliveryMin: number
  taxRate: number
  maxOrderItems: number
  orderPrefix: string
  timezone: string
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Zoeport",
  storeEmail: "hello@zoeport.com",
  storePhone: "+1 (555) 000-0000",
  deliveryFee: 4.99,
  freeDeliveryMin: 50,
  taxRate: 0.08,
  maxOrderItems: 50,
  orderPrefix: "ZP",
  timezone: "America/New_York",
}

// In-memory store — replace with DB model for persistence across restarts
let settings: StoreSettings = { ...DEFAULT_SETTINGS }

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const { Settings } = await import("@/lib/db/models/settings")
  const existing = await Settings.findOne()
  if (!existing) {
    const created = await Settings.create(DEFAULT_SETTINGS)
    return NextResponse.json({ settings: created.toObject() as unknown as StoreSettings })
  }
  const lean = await Settings.findOne().lean() as unknown as StoreSettings
  return NextResponse.json({ settings: lean })
}

export async function PATCH(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()
  const body = await req.json()

  const { Settings } = await import("@/lib/db/models/settings")

  const update: Partial<StoreSettings> = {}
  const numericFields = ["deliveryFee", "freeDeliveryMin", "taxRate", "maxOrderItems"] as const
  const stringFields = ["storeName", "storeEmail", "storePhone", "orderPrefix", "timezone"] as const

  for (const field of numericFields) {
    if (body[field] !== undefined) {
      update[field] = Number(body[field])
    }
  }
  for (const field of stringFields) {
    if (body[field] !== undefined) {
      update[field] = String(body[field])
    }
  }

  const doc = await Settings.findOne()
  if (!doc) {
    await Settings.create({ ...DEFAULT_SETTINGS, ...update })
  } else {
    await Settings.updateOne({}, { $set: update })
  }

  const result = await Settings.findOne().lean() as unknown as StoreSettings
  return NextResponse.json({
    success: true,
    settings: result,
  })
}
