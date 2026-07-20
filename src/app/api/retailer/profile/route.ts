import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Retailer } from "@/lib/db/models/retailer"
import { User } from "@/lib/db/models/user"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

const ALLOWED_BUSINESS_FIELDS = [
  "businessName",
  "businessType",
  "category",
  "gstNumber",
  "panNumber",
  "yearsInBusiness",
  "website",
] as const

const ALLOWED_ADDRESS_FIELDS = [
  "addressLine1",
  "addressLine2",
  "city",
  "state",
  "country",
  "pincode",
] as const

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const [retailer, user] = await Promise.all([
    Retailer.findOne({ user: session.user.id }).lean(),
    User.findById(session.user.id).select("name email phone role").lean(),
  ])

  if (!retailer) {
    return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 })
  }

  const serializedRetailer = serialize(retailer)

  return NextResponse.json({
    retailer: {
      businessName: serializedRetailer.businessName,
      gstNumber: serializedRetailer.gstNumber,
      panNumber: serializedRetailer.panNumber,
      businessType: serializedRetailer.businessType,
      category: serializedRetailer.category,
      yearsInBusiness: serializedRetailer.yearsInBusiness,
      website: serializedRetailer.website ?? null,
      addressLine1: serializedRetailer.addressLine1,
      addressLine2: serializedRetailer.addressLine2 ?? null,
      city: serializedRetailer.city,
      state: serializedRetailer.state,
      country: serializedRetailer.country,
      pincode: serializedRetailer.pincode,
      status: serializedRetailer.status,
      commissionRate: serializedRetailer.commissionRate,
      createdAt: serializedRetailer.createdAt,
    },
    user: user
      ? {
          name: (user as any).name,
          email: (user as any).email,
          phone: (user as any).phone ?? null,
          role: (user as any).role,
        }
      : null,
  })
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

  const section = body.section as string | undefined
  if (!section || !["business", "address"].includes(section)) {
    return NextResponse.json({ error: "Invalid section. Must be 'business' or 'address'." }, { status: 400 })
  }

  if (section === "business") {
    for (const field of ALLOWED_BUSINESS_FIELDS) {
      if (field in body) {
        let value = body[field]
        if (field === "yearsInBusiness") {
          value = Number(value)
          if (isNaN(value) || value < 0) {
            return NextResponse.json({ error: `Invalid value for ${field}` }, { status: 400 })
          }
        } else if (typeof value === "string") {
          value = value.trim()
        }
        ;(retailer as any)[field] = value
      }
    }
  } else if (section === "address") {
    for (const field of ALLOWED_ADDRESS_FIELDS) {
      if (field in body) {
        let value = body[field]
        if (typeof value === "string") {
          value = value.trim()
        }
        ;(retailer as any)[field] = value
      }
    }
  }

  await retailer.save()

  return NextResponse.json({ success: true })
}
