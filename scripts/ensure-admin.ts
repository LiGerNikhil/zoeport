import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import bcrypt from "bcryptjs"
import { connectToDatabase } from "../src/lib/db/connect"
import { User } from "../src/lib/db/models/user"
import mongoose from "mongoose"

async function ensureAdmin() {
  const start = Date.now()
  console.log("⏳ Connecting to MongoDB...")
  await connectToDatabase()
  console.log(`✅ Connected (${Date.now() - start}ms)`)

  const email = process.env.AUTH_ADMIN_EMAIL ?? "admin@zoeport.com"
  const password = process.env.AUTH_ADMIN_PASSWORD ?? "admin123"

  const existing = await User.findOne({ email })
  if (existing) {
    const hashed = await bcrypt.hash(password, 10)
    await User.updateOne({ email }, { $set: { password: hashed, role: "admin", isActive: true } })
    console.log(`✅ Updated admin: ${email}`)
  } else {
    const hashed = await bcrypt.hash(password, 10)
    await User.create({
      name: "Admin User",
      email,
      password: hashed,
      role: "admin",
      isActive: true,
      addresses: [
        {
          fullName: "Admin User",
          street: "123 Main St",
          city: "New York",
          state: "NY",
          zip: "10001",
          country: "US",
          isDefault: true,
          label: "Office",
        },
      ],
    })
    console.log(`✅ Created admin: ${email}`)
  }

  console.log(`\nDone (${Date.now() - start}ms)`)
  await mongoose.disconnect()
}

ensureAdmin().catch((err) => {
  console.error("❌ Failed:", err)
  process.exit(1)
})
