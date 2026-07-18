import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IProduct extends Document {
  name: string
  slug: string
  description?: string
  unit?: string
  category?: mongoose.Types.ObjectId
  images: string[]
  price: number
  comparePrice?: number
  sku?: string
  stock: number
  isActive: boolean
  isFeatured: boolean
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, maxlength: 2000 },
    unit: { type: String, trim: true, default: "piece" },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    images: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, min: 0 },
    sku: { type: String, trim: true },
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
)

export const Product: Model<IProduct> =
  mongoose.models.Product ??
  mongoose.model<IProduct>("Product", ProductSchema)
