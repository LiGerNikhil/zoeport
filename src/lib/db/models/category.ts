import mongoose, { Schema, type Document, type Model } from "mongoose"

/* ── Sub-Category Sub-schema ── */

export interface ISubCategory {
  name: string
  slug: string
  image?: string
}

const SubCategorySchema = new Schema<ISubCategory>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: String,
  },
  { _id: true },
)

/* ── Category Model ── */

export interface ICategory extends Document {
  name: string
  slug: string
  description?: string
  image?: string
  parent?: mongoose.Types.ObjectId
  subCategories: ISubCategory[]
  isActive: boolean
  order: number
  priorityOrder: number
  createdAt: Date
  updatedAt: Date
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, maxlength: 500 },
    image: String,
    parent: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    subCategories: { type: [SubCategorySchema], default: [] },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    priorityOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
)

export const Category: Model<ICategory> =
  mongoose.models.Category ??
  mongoose.model<ICategory>("Category", CategorySchema)
