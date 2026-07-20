import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IRetailerPayout extends Document {
  retailer: mongoose.Types.ObjectId
  amount: number
  method: "upi" | "bank_transfer"
  upiId?: string
  bankAccount?: {
    accountNumber: string
    ifscCode: string
    bankName: string
    accountHolder: string
  }
  status: "pending" | "processing" | "completed" | "failed"
  transactionId?: string
  remarks?: string
  processedBy?: mongoose.Types.ObjectId
  processedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const BankAccountSchema = new Schema(
  {
    accountNumber: { type: String, required: true, trim: true },
    ifscCode: { type: String, required: true, trim: true },
    bankName: { type: String, required: true, trim: true },
    accountHolder: { type: String, required: true, trim: true },
  },
  { _id: false },
)

const RetailerPayoutSchema = new Schema<IRetailerPayout>(
  {
    retailer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    method: {
      type: String,
      enum: ["upi", "bank_transfer"],
      required: true,
    },
    upiId: { type: String, trim: true },
    bankAccount: { type: BankAccountSchema },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    transactionId: { type: String, trim: true },
    remarks: { type: String, trim: true },
    processedBy: { type: Schema.Types.ObjectId, ref: "User" },
    processedAt: { type: Date },
  },
  { timestamps: true },
)

RetailerPayoutSchema.index({ retailer: 1 })
RetailerPayoutSchema.index({ status: 1 })

export const RetailerPayout: Model<IRetailerPayout> =
  mongoose.models.RetailerPayout ??
  mongoose.model<IRetailerPayout>("RetailerPayout", RetailerPayoutSchema)
