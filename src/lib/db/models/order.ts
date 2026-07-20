import mongoose, { Schema, type Document, type Model } from "mongoose"
import type { IAddress } from "./user"

/* ── Order Item Sub-schema ── */

export interface IOrderItem {
  product: mongoose.Types.ObjectId
  name: string
  price: number
  quantity: number
  image?: string
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: String,
  },
  { _id: false },
)

/* ── Delivery Slot Sub-schema ── */

export interface IDeliverySlot {
  date: string
  time: string
}

const DeliverySlotSchema = new Schema<IDeliverySlot>(
  { date: { type: String, required: true }, time: { type: String, required: true } },
  { _id: false },
)

/* ── Retailer Items Sub-schema ── */

export interface IRetailerItemEntry {
  retailer: mongoose.Types.ObjectId
  items: Array<{
    product: mongoose.Types.ObjectId
    name: string
    price: number
    quantity: number
    image?: string
  }>
  subtotal: number
  status: string
}

const RetailerOrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: String,
  },
  { _id: false },
)

const RetailerItemEntrySchema = new Schema<IRetailerItemEntry>(
  {
    retailer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [RetailerOrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
  },
  { _id: false },
)

/* ── Order Model ── */

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"

export type DeliveryStatus =
  | "pending"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"

export interface IOrder extends Document {
  orderNumber: string
  user: mongoose.Types.ObjectId
  items: IOrderItem[]
  shippingAddress: IAddress
  deliverySlot?: IDeliverySlot
  paymentMethod?: string
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  subtotal: number
  tax: number
  shipping: number
  total: number
  retailer?: mongoose.Types.ObjectId
  retailerItems?: IRetailerItemEntry[]
  deliveryStatus?: DeliveryStatus
  deliveryPartner?: string
  trackingNumber?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: { type: [OrderItemSchema], required: true },
    shippingAddress: { type: Schema.Types.Mixed, required: true },
    deliverySlot: { type: DeliverySlotSchema, default: null },
    paymentMethod: String,
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    retailer: { type: Schema.Types.ObjectId, ref: "User" },
    retailerItems: { type: [RetailerItemEntrySchema], default: [] },
    deliveryStatus: {
      type: String,
      enum: ["pending", "picked_up", "out_for_delivery", "delivered"],
      default: "pending",
    },
    deliveryPartner: { type: String, trim: true },
    trackingNumber: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true },
)

OrderSchema.index({ user: 1 })

export const Order: Model<IOrder> =
  mongoose.models.Order ?? mongoose.model<IOrder>("Order", OrderSchema)
