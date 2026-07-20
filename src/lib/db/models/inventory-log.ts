import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IInventoryLog extends Document {
  product: mongoose.Types.ObjectId
  retailer: mongoose.Types.ObjectId
  previousQuantity: number
  newQuantity: number
  change: number
  action: "restock" | "adjustment" | "sale" | "return" | "cancellation"
  notes?: string
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const InventoryLogSchema = new Schema<IInventoryLog>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    retailer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    previousQuantity: { type: Number, required: true, min: 0 },
    newQuantity: { type: Number, required: true, min: 0 },
    change: { type: Number, required: true },
    action: {
      type: String,
      enum: ["restock", "adjustment", "sale", "return", "cancellation"],
      required: true,
    },
    notes: { type: String, trim: true },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
)

InventoryLogSchema.index({ product: 1 })
InventoryLogSchema.index({ retailer: 1 })
InventoryLogSchema.index({ createdAt: -1 })

export const InventoryLog: Model<IInventoryLog> =
  mongoose.models.InventoryLog ??
  mongoose.model<IInventoryLog>("InventoryLog", InventoryLogSchema)
