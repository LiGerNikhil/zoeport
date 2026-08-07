import mongoose, { Schema, type Document, type Model } from "mongoose"

/* ── Address Sub-schema ── */

export interface IAddress {
  fullName: string
  street: string
  city: string
  state: string
  zip: string
  country: string
  phone?: string
  isDefault: boolean
  label?: string
}

const AddressSchema = new Schema<IAddress>(
  {
    fullName: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, required: true, default: "US" },
    phone: String,
    isDefault: { type: Boolean, default: false },
    label: { type: String, default: "Home" },
  },
  { _id: true },
)

/* ── User Model ── */

export interface IUser extends Document {
  name: string
  email: string
  password: string
  phone?: string
  role: "customer" | "admin" | "retailer"
  avatar?: string
  isActive: boolean
  addresses: IAddress[]
  wishlist: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ["customer", "admin", "retailer"],
      default: "customer",
    },
    avatar: String,
    isActive: { type: Boolean, default: true },
    addresses: { type: [AddressSchema], default: [] },
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  },
  { timestamps: true },
)

export const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>("User", UserSchema)
