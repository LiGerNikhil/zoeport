import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { Category } from "@/lib/db/models/category"

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .replace(/^-|-$/g, "")
}

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") ?? ""
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10)))

  const filter: Record<string, unknown> = {}
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
    ]
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ])

  return NextResponse.json({
    products: serialize(products).map((p: any) => ({
      _id: p._id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      unit: p.unit,
      category: p.category ?? null,
      images: p.images ?? [],
      price: p.price,
      comparePrice: p.comparePrice ?? null,
      sku: p.sku ?? "",
      stock: p.stock,
      isActive: p.isActive,
      isFeatured: p.isFeatured,
      tags: p.tags ?? [],
      createdAt: p.createdAt,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { name, description, unit, category, images, price, comparePrice, sku, stock, isActive, isFeatured, tags } = body

  if (!name || price === undefined || price < 0) {
    return NextResponse.json({ error: "Name and valid price required" }, { status: 400 })
  }

  await connectToDatabase()

  let slug = slugify(name)
  const existing = await Product.findOne({ slug })
  if (existing) {
    slug = slug + "-" + Date.now().toString(36)
  }

  const product = await Product.create({
    name,
    slug,
    description: description ?? "",
    unit: unit ?? "piece",
    category: category ?? null,
    images: images ?? [],
    price,
    comparePrice: comparePrice ?? null,
    sku: sku ?? "",
    stock: Math.max(0, stock ?? 0),
    isActive: isActive ?? true,
    isFeatured: isFeatured ?? false,
    tags: tags ?? [],
  })

  return NextResponse.json({
    success: true,
    product: { _id: product._id.toString(), slug: product.slug },
  })
}
