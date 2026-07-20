import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { RetailerCategory } from "@/lib/db/models/retailer-category"
import { InventoryLog } from "@/lib/db/models/inventory-log"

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
  if (!session || session.user.role !== "retailer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await connectToDatabase()

  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") ?? ""
  const status = searchParams.get("status") ?? "all"
  const approvalStatus = searchParams.get("approvalStatus") ?? ""
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))

  const filter: Record<string, unknown> = {
    retailer: session.user.id,
    isActive: true,
  }

  if (status !== "all") {
    filter.approvalStatus = status
  }

  if (approvalStatus) {
    filter.approvalStatus = approvalStatus
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } },
    ]
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .populate("subCategory", "name slug")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ])

  return NextResponse.json({
    products: serialize(products),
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

  const body = await req.json()
  const {
    name,
    description,
    shortDescription,
    unit,
    category,
    subCategory,
    images,
    price,
    comparePrice,
    costPrice,
    discount,
    tax,
    commission,
    sku,
    barcode,
    stock,
    lowStockThreshold,
    weight,
    dimensions,
    tags,
    brand,
    variants,
    deliveryTime,
    shippingCost,
    codAvailable,
    seoTitle,
    seoDescription,
    seoKeywords,
  } = body

  if (!name || price === undefined || price < 0) {
    return NextResponse.json({ error: "Name and valid price required" }, { status: 400 })
  }

  if (stock !== undefined && stock < 0) {
    return NextResponse.json({ error: "Stock cannot be negative" }, { status: 400 })
  }

  if (discount !== undefined && (discount < 0 || discount > 100)) {
    return NextResponse.json({ error: "Discount must be between 0 and 100" }, { status: 400 })
  }

  await connectToDatabase()

  if (category) {
    const approvedCategory = await RetailerCategory.findOne({
      retailer: session.user.id,
      category,
      status: "approved",
    }).lean()

    if (!approvedCategory) {
      return NextResponse.json(
        { error: "Category not approved for this retailer" },
        { status: 400 },
      )
    }
  }

  let slug = slugify(name)
  let slugSuffix = 0
  let baseSlug = slug
  while (await Product.findOne({ slug }).lean()) {
    slugSuffix++
    slug = `${baseSlug}-${slugSuffix}`
  }

  const initialStock = Math.max(0, stock ?? 0)

  const product = await Product.create({
    name,
    slug,
    description: description ?? "",
    shortDescription: shortDescription ?? "",
    unit: unit ?? "piece",
    category: category ?? null,
    subCategory: subCategory ?? null,
    images: images ?? [],
    price,
    comparePrice: comparePrice ?? null,
    costPrice: costPrice ?? null,
    discount: discount ?? 0,
    tax: tax ?? 0,
    commission: commission ?? 0,
    sku: sku ?? "",
    barcode: barcode ?? "",
    stock: initialStock,
    lowStockThreshold: lowStockThreshold ?? 10,
    weight: weight ?? null,
    dimensions: dimensions ?? null,
    isActive: true,
    isFeatured: false,
    tags: tags ?? [],
    brand: brand ?? "",
    variants: variants ?? [],
    visibility: "pending",
    seoTitle: seoTitle ?? "",
    seoDescription: seoDescription ?? "",
    seoKeywords: seoKeywords ?? [],
    deliveryTime: deliveryTime ?? "",
    shippingCost: shippingCost ?? 0,
    codAvailable: codAvailable ?? true,
    totalSold: 0,
    totalRevenue: 0,
    averageRating: 0,
    reviewCount: 0,
    viewCount: 0,
    retailer: session.user.id,
    approvalStatus: "pending",
  })

  await InventoryLog.create({
    product: product._id,
    retailer: session.user.id,
    previousQuantity: 0,
    newQuantity: initialStock,
    change: initialStock,
    action: "restock",
    notes: "Initial stock setup",
    createdBy: session.user.id,
  })

  return NextResponse.json({
    success: true,
    product: { _id: product._id.toString(), slug: product.slug },
  })
}
