import mongoose from "mongoose"

const cached: {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
} = { conn: null, promise: null }

export async function connectToDatabase() {
  if (cached.conn) return cached.conn

  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error("MONGODB_URI is not defined in environment")

  cached.promise =
    cached.promise ??
    mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })

  cached.conn = await cached.promise
  return cached.conn
}
