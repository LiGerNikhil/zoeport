import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { User } from "@/lib/db/models/user"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json()

  await connectToDatabase()

  const user = await User.findById(session.user.id)
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  const subDoc = (user.addresses as any).id(id)
  if (!subDoc) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 })
  }

  const allowed = ["fullName", "street", "city", "state", "zip", "country", "phone", "isDefault", "label"]
  for (const key of allowed) {
    if (body[key] !== undefined) {
      subDoc[key] = body[key]
    }
  }

  if (subDoc.isDefault) {
    for (const addr of user.addresses) {
      if ((addr as any)._id.toString() !== id) {
        addr.isDefault = false
      }
    }
  }

  await user.save()

  return NextResponse.json({ success: true, address: subDoc.toObject() })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  await connectToDatabase()

  const user = await User.findById(session.user.id)
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  const subDoc = (user.addresses as any).id(id)
  if (!subDoc) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 })
  }

  subDoc.deleteOne()
  await user.save()

  return NextResponse.json({ success: true })
}
