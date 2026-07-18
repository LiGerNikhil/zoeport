import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import bcrypt from "bcryptjs"
import { connectToDatabase } from "../src/lib/db/connect"
import { User } from "../src/lib/db/models/user"
import mongoose from "mongoose"

async function main() {
  const start = Date.now()
  console.log("Connecting to MongoDB...")
  await connectToDatabase()
  console.log(`Connected (${Date.now() - start}ms)`)

  const oldEmail = "info@zoeport.com"
  const newEmail = "amit@zoeport.com"
  const password = "admin123"

  const oldUser = await User.findOne({ email: oldEmail })
  if (oldUser) {
    await User.deleteOne({ email: oldEmail })
    console.log(`Deleted old admin: ${oldEmail}`)
  } else {
    console.log(`No old admin found at ${oldEmail}`)
  }

  const existing = await User.findOne({ email: newEmail })
  if (existing) {
    const hashed = await bcrypt.hash(password, 10)
    await User.updateOne(
      { email: newEmail },
      { $set: { password: hashed, role: "admin", isActive: true, name: "Amit" } },
    )
    console.log(`Updated existing user to admin: ${newEmail}`)
  } else {
    const hashed = await bcrypt.hash(password, 10)
    await User.create({
      name: "Amit",
      email: newEmail,
      password: hashed,
      role: "admin",
      isActive: true,
      addresses: [
        {
          fullName: "Amit",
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
    console.log(`Created new admin: ${newEmail}`)
  }

  const verify = await User.findOne({ email: newEmail })
  if (verify) {
    console.log(`Verified: ${verify.email} role=${verify.role} active=${verify.isActive}`)
  }

  console.log(`Done (${Date.now() - start}ms)`)
  await mongoose.disconnect()
}

main().catch((err) => {
  console.error("Failed:", err)
  process.exit(1)
})
