import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IRetailerEarning extends Document {
  retailer: mongoose.Types.ObjectId
  order: mongoose.Types.ObjectId
  product: mongoose.Types.ObjectId
  orderAmount: number
  commission: number
  gst: number
  netEarning: number
  status: "pending" | "settled" | "cancelled"
  settledAt?: Date
  createdAt: Date
  updatedAt: Date
}

const RetailerEarningSchema = new Schema<IRetailerEarning>(
  {
    retailer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    orderAmount: { type: Number, required: true, min: 0 },
    commission: { type: Number, required: true, min: 0 },
    gst: { type: Number, required: true, min: 0 },
    netEarning: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "settled", "cancelled"],
      default: "pending",
    },
    settledAt: { type: Date },
  },
  { timestamps: true },
)

RetailerEarningSchema.index({ retailer: 1, status: 1 })
RetailerEarningSchema.index({ createdAt: -1 })

export const RetailerEarning: Model<IRetailerEarning> =
  mongoose.models.RetailerEarning ??
  mongoose.model<IRetailerEarning>("RetailerEarning", RetailerEarningSchema)
