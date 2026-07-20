import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import { connectToDatabase } from "../src/lib/db/connect"
import { Product } from "../src/lib/db/models/product"
import mongoose from "mongoose"

async function main() {
  const start = Date.now()
  console.log("Connecting to MongoDB...")
  await connectToDatabase()
  console.log(`Connected (${Date.now() - start}ms)`)

  const products = await Product.find({
    $or: [{ images: { $exists: false } }, { images: [] }],
  }).lean()
  console.log(`Found ${products.length} products without images`)

  let updated = 0
  for (const product of products) {
    const p = product as any
    const seed = p.slug || p._id.toString()
    const imageUrl = `https://picsum.photos/seed/${seed}/400/400`
    await Product.updateOne(
      { _id: p._id },
      { $set: { images: [imageUrl] } }
    )
    updated++
    console.log(`  [${updated}/${products.length}] Updated: ${p.name}`)
  }

  console.log(`\nDone! Updated ${updated} products with images (${Date.now() - start}ms)`)
  await mongoose.disconnect()
}

main().catch((err) => {
  console.error("Failed:", err)
  process.exit(1)
})
