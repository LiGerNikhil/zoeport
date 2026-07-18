import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { User } from "@/lib/db/models/user"
import { Product } from "@/lib/db/models/product"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await connectToDatabase()

  const user = await User.findById(session.user.id).populate("wishlist").lean()
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  return NextResponse.json({ items: serialize((user as any).wishlist ?? []) })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { productId } = await req.json()
  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 })
  }

  await connectToDatabase()

  const product = await Product.findById(productId).lean()
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  }

  const user = await User.findById(session.user.id)
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  const idx = (user.wishlist as any[]).findIndex(
    (id: any) => id.toString() === productId,
  )

  let added: boolean
  if (idx >= 0) {
    user.wishlist.splice(idx, 1)
    added = false
  } else {
    user.wishlist.push(productId)
    added = true
  }

  await user.save()

  return NextResponse.json({ success: true, added })
}
