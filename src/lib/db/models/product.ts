import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IVariant {
  name: string
  value: string
  price?: number
  stock?: number
  sku?: string
}

export interface IProduct extends Document {
  name: string
  slug: string
  description?: string
  shortDescription?: string
  unit?: string
  category?: mongoose.Types.ObjectId
  subCategory?: mongoose.Types.ObjectId
  images: string[]
  price: number
  comparePrice?: number
  costPrice?: number
  discount?: number
  tax?: number
  commission?: number
  sku?: string
  barcode?: string
  stock: number
  lowStockThreshold?: number
  weight?: number
  dimensions?: { length?: number; width?: number; height?: number }
  isActive: boolean
  isFeatured: boolean
  tags: string[]
  brand?: string
  retailer?: mongoose.Types.ObjectId
  approvalStatus: "pending" | "approved" | "rejected"
  visibility: "draft" | "published" | "pending"
  seoTitle?: string
  seoDescription?: string
  seoKeywords?: string[]
  variants?: IVariant[]
  deliveryTime?: string
  shippingCost?: number
  codAvailable?: boolean
  totalSold?: number
  totalRevenue?: number
  averageRating?: number
  reviewCount?: number
  viewCount?: number
  createdAt: Date
  updatedAt: Date
}

const VariantSchema = new Schema<IVariant>(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    price: { type: Number, min: 0 },
    stock: { type: Number, min: 0 },
    sku: { type: String, trim: true },
  },
  { _id: false },
)

const DimensionsSchema = new Schema(
  {
    length: { type: Number, min: 0 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
  },
  { _id: false },
)

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, maxlength: 2000 },
    shortDescription: { type: String, maxlength: 500 },
    unit: { type: String, trim: true, default: "piece" },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    subCategory: { type: Schema.Types.ObjectId, ref: "Category" },
    images: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, min: 0 },
    costPrice: { type: Number, min: 0 },
    discount: { type: Number, min: 0, max: 100, default: 0 },
    tax: { type: Number, min: 0, default: 0 },
    commission: { type: Number, min: 0, default: 0 },
    sku: { type: String, trim: true },
    barcode: { type: String, trim: true },
    stock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 10, min: 0 },
    weight: { type: Number, min: 0 },
    dimensions: { type: DimensionsSchema },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
    brand: { type: String, trim: true },
    retailer: { type: Schema.Types.ObjectId, ref: "User" },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
    },
    visibility: {
      type: String,
      enum: ["draft", "published", "pending"],
      default: "pending",
    },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    seoKeywords: { type: [String], default: [] },
    variants: { type: [VariantSchema], default: [] },
    deliveryTime: { type: String, trim: true },
    shippingCost: { type: Number, min: 0, default: 0 },
    codAvailable: { type: Boolean, default: true },
    totalSold: { type: Number, default: 0, min: 0 },
    totalRevenue: { type: Number, default: 0, min: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    viewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
)

ProductSchema.index({ retailer: 1 })
ProductSchema.index({ approvalStatus: 1 })

export const Product: Model<IProduct> =
  mongoose.models.Product ??
  mongoose.model<IProduct>("Product", ProductSchema)
