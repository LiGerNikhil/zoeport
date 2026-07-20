import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const products = await Product.find({
    retailer: session.user.id,
    isActive: true,
    $expr: { $lte: ["$stock", "$lowStockThreshold"] },
  })
    .select("name sku stock lowStockThreshold brand images price")
    .sort({ stock: 1 })
    .lean()

  return NextResponse.json({
    products: serialize(products),
    total: products.length,
  })
}
