import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Retailer } from "@/lib/db/models/retailer"

const ALLOWED_DOC_KEYS = [
  "gstCertificate",
  "panCard",
  "aadhaarCard",
  "shopLicense",
  "cancelledCheque",
  "profilePhoto",
] as const

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const retailer = await Retailer.findOne({ user: session.user.id })
    .select("documents")
    .lean()

  if (!retailer) {
    return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 })
  }

  return NextResponse.json({ documents: (retailer as any).documents || {} })
}

export async function PUT(request: Request) {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const retailer = await Retailer.findOne({ user: session.user.id })
  if (!retailer) {
    return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 })
  }

  let body: Record<string, any>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { key, url } = body
  if (!key || !ALLOWED_DOC_KEYS.includes(key)) {
    return NextResponse.json({ error: "Invalid document key" }, { status: 400 })
  }
  if (typeof url !== "string") {
    return NextResponse.json({ error: "URL must be a string" }, { status: 400 })
  }

  if (!retailer.documents) {
    retailer.documents = {} as any
  }
  ;(retailer.documents as any)[key] = url.trim() || undefined

  await retailer.save()

  return NextResponse.json({ success: true })
}
