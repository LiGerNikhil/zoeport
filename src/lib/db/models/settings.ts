import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface ISettings extends Document {
  storeName: string
  storeEmail: string
  storePhone: string
  deliveryFee: number
  freeDeliveryMin: number
  taxRate: number
  maxOrderItems: number
  orderPrefix: string
  timezone: string
}

const SettingsSchema = new Schema<ISettings>(
  {
    storeName: { type: String, default: "Zoeport" },
    storeEmail: { type: String, default: "hello@zoeport.com" },
    storePhone: { type: String, default: "+1 (555) 000-0000" },
    deliveryFee: { type: Number, default: 4.99, min: 0 },
    freeDeliveryMin: { type: Number, default: 50, min: 0 },
    taxRate: { type: Number, default: 0.08, min: 0, max: 1 },
    maxOrderItems: { type: Number, default: 50, min: 1 },
    orderPrefix: { type: String, default: "ZP" },
    timezone: { type: String, default: "America/New_York" },
  },
  { timestamps: true },
)

export const Settings: Model<ISettings> =
  mongoose.models.Settings ?? mongoose.model<ISettings>("Settings", SettingsSchema)
