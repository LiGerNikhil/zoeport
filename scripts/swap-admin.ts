import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import bcrypt from "bcryptjs"
import { connectToDatabase } from "../src/lib/db/connect"
import { User } from "../src/lib/db/models/user"
import mongoose from "mongoose"

async function swapAdmin() {
  const start = Date.now()
  console.log("⏳ Connecting to MongoDB...")
  await connectToDatabase()
  console.log(`✅ Connected (${Date.now() - start}ms)`)

  const oldEmail = "admin@zoeport.com"
  const newEmail = "info@zoeport.com"
  const password = "admin123"

  const old = await User.findOne({ email: oldEmail })
  if (old) {
    await User.deleteOne({ email: oldEmail })
    console.log(`🗑️ Deleted old admin: ${oldEmail}`)
  } else {
    console.log(`ℹ️  No old admin found at ${oldEmail}`)
  }

  const existing = await User.findOne({ email: newEmail })
  if (existing) {
    const hashed = await bcrypt.hash(password, 10)
    await User.updateOne({ email: newEmail }, { $set: { password: hashed, role: "admin", isActive: true } })
    console.log(`✅ Updated existing user to admin: ${newEmail}`)
  } else {
    const hashed = await bcrypt.hash(password, 10)
    await User.create({
      name: "Admin",
      email: newEmail,
      password: hashed,
      role: "admin",
      isActive: true,
      addresses: [
        {
          fullName: "Admin",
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
    console.log(`✅ Created new admin: ${newEmail}`)
  }

  console.log(`\nDone (${Date.now() - start}ms)`)
  await mongoose.disconnect()
}

swapAdmin().catch((err) => {
  console.error("❌ Failed:", err)
  process.exit(1)
})
