import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import bcrypt from "bcryptjs"
import { connectToDatabase } from "../src/lib/db/connect"
import { User } from "../src/lib/db/models/user"
import mongoose from "mongoose"

async function verify() {
  await connectToDatabase()

  const user = await User.findOne({ email: "info@zoeport.com" })
  if (!user) {
    console.log("❌ No user found at info@zoeport.com — creating now...")
    const hashed = await bcrypt.hash("admin123", 10)
    await User.create({
      name: "Admin",
      email: "info@zoeport.com",
      password: hashed,
      role: "admin",
      isActive: true,
    })
    console.log("✅ Created info@zoeport.com with role: admin")
  } else {
    const valid = await bcrypt.compare("admin123", user.password)
    console.log(`Found: ${user.email}`)
    console.log(`Role:   ${user.role}`)
    console.log(`Active: ${user.isActive}`)
    console.log(`Pass:   ${valid ? "✅ matches" : "❌ WRONG"}`)

    if (user.role !== "admin" || !valid || !user.isActive) {
      const hashed = await bcrypt.hash("admin123", 10)
      await User.updateOne(
        { email: "info@zoeport.com" },
        { $set: { password: hashed, role: "admin", isActive: true } }
      )
      console.log("✅ Fixed role/password/active")
    }
  }

  const check = await User.findOne({ email: "info@zoeport.com" })
  if (check) {
    const ok = await bcrypt.compare("admin123", check.password)
    console.log(`\nFinal: role=${check.role} active=${check.isActive} pass_match=${ok}`)
  }

  await mongoose.disconnect()
}

verify().catch(console.error)
