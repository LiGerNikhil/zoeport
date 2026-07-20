import mongoose, { Schema, type Document, type Model } from "mongoose"

export type RetailerStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "rejected"
  | "suspended"

export interface IRetailer extends Document {
  user: mongoose.Types.ObjectId
  status: RetailerStatus
  businessName: string
  gstNumber: string
  panNumber: string
  businessType: string
  category: string
  yearsInBusiness: number
  website?: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  country: string
  pincode: string
  documents: {
    gstCertificate?: string
    panCard?: string
    aadhaarCard?: string
    shopLicense?: string
    cancelledCheque?: string
    profilePhoto?: string
  }
  categories: mongoose.Types.ObjectId[]
  commissionRate: number
  walletBalance: number
  pendingEarnings: number
  settledEarnings: number
  totalRevenue: number
  totalOrders: number
  totalProducts: number
  averageRating: number
  remarks?: string
  approvedBy?: mongoose.Types.ObjectId
  approvedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const RetailerSchema = new Schema<IRetailer>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["pending", "under_review", "approved", "rejected", "suspended"],
      default: "pending",
    },
    businessName: { type: String, required: true, trim: true },
    gstNumber: { type: String, required: true, trim: true },
    panNumber: { type: String, required: true, trim: true },
    businessType: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    yearsInBusiness: { type: Number, required: true, min: 0 },
    website: { type: String, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    country: { type: String, required: true, default: "India" },
    pincode: { type: String, required: true, trim: true },
    documents: {
      gstCertificate: String,
      panCard: String,
      aadhaarCard: String,
      shopLicense: String,
      cancelledCheque: String,
      profilePhoto: String,
    },
    categories: {
      type: [Schema.Types.ObjectId],
      ref: "Category",
      default: [],
    },
    commissionRate: { type: Number, default: 10, min: 0, max: 100 },
    walletBalance: { type: Number, default: 0, min: 0 },
    pendingEarnings: { type: Number, default: 0, min: 0 },
    settledEarnings: { type: Number, default: 0, min: 0 },
    totalRevenue: { type: Number, default: 0, min: 0 },
    totalOrders: { type: Number, default: 0, min: 0 },
    totalProducts: { type: Number, default: 0, min: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    remarks: String,
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: Date,
  },
  { timestamps: true },
)
RetailerSchema.index({ status: 1 })

export const Retailer: Model<IRetailer> =
  mongoose.models.Retailer ??
  mongoose.model<IRetailer>("Retailer", RetailerSchema)
