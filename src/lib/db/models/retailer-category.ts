import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IRetailerCategory extends Document {
  retailer: mongoose.Types.ObjectId
  category: mongoose.Types.ObjectId
  status: "pending" | "approved" | "rejected"
  requestedAt: Date
  approvedAt?: Date
  approvedBy?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const RetailerCategorySchema = new Schema<IRetailerCategory>(
  {
    retailer: {
      type: Schema.Types.ObjectId,
      ref: "Retailer",
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    requestedAt: { type: Date, default: Date.now },
    approvedAt: { type: Date },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
)

RetailerCategorySchema.index({ retailer: 1, category: 1 }, { unique: true })

export const RetailerCategory: Model<IRetailerCategory> =
  mongoose.models.RetailerCategory ??
  mongoose.model<IRetailerCategory>("RetailerCategory", RetailerCategorySchema)
