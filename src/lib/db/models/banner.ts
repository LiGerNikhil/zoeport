import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IBanner extends Document {
  title: string
  subtitle?: string
  image: string
  targetType: "product" | "category" | "url" | "none"
  targetSlug?: string
  link?: string
  isActive: boolean
  order: number
  startDate?: Date
  endDate?: Date
  createdAt: Date
  updatedAt: Date
}

const BannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, maxlength: 300 },
    image: { type: String, required: true },
    targetType: {
      type: String,
      enum: ["product", "category", "url", "none"],
      default: "none",
    },
    targetSlug: String,
    link: String,
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    startDate: Date,
    endDate: Date,
  },
  { timestamps: true },
)

export const Banner: Model<IBanner> =
  mongoose.models.Banner ??
  mongoose.model<IBanner>("Banner", BannerSchema)
