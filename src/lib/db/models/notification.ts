import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface INotification extends Document {
  user: mongoose.Types.ObjectId
  title: string
  message: string
  type: string
  read: boolean
  link?: string
  createdAt: Date
  updatedAt: Date
}

const NotificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, required: true },
    read: { type: Boolean, default: false },
    link: String,
  },
  { timestamps: true },
)

NotificationSchema.index({ user: 1, read: 1 })

export const Notification: Model<INotification> =
  mongoose.models.Notification ??
  mongoose.model<INotification>("Notification", NotificationSchema)
