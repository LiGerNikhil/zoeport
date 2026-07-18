import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { User } from "@/lib/db/models/user"

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await connectToDatabase()
  const user = await User.findById(session.user.id).select("addresses").lean()
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  return NextResponse.json({ addresses: user.addresses ?? [] })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const { fullName, street, city, state, zip, country, phone, isDefault, label } = body

  if (!fullName || !street || !city || !state || !zip) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  await connectToDatabase()

  const user = await User.findById(session.user.id)
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  const newAddress = {
    fullName,
    street,
    city,
    state,
    zip: String(zip),
    country: country ?? "US",
    phone: phone ?? "",
    isDefault: isDefault ?? false,
    label: label ?? "Home",
  }

  if (newAddress.isDefault) {
    for (const addr of user.addresses) {
      addr.isDefault = false
    }
  }

  user.addresses.push(newAddress)
  await user.save()

  const added = user.addresses[user.addresses.length - 1]
  return NextResponse.json({
    success: true,
    address: {
      _id: (added as any)._id.toString(),
      ...newAddress,
    },
  })
}
