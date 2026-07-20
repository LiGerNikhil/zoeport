import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import { connectToDatabase } from "../src/lib/db/connect"
import { Product } from "../src/lib/db/models/product"
import { Category } from "../src/lib/db/models/category"
import mongoose from "mongoose"

function pexelsUrl(id: number): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`
}

const categoryImages: Record<string, number[]> = {
  "fruits-vegetables": [9922672, 2872755, 1327838],
  "dairy-breakfast": [5946755, 5184954, 42064],
  "munchies-snacks": [264917, 5634330, 4902052],
  "beverages": [4389679, 4197793, 312418],
  "instant-frozen": [6969874, 7937858, 8005815],
  "instant-frozen-food": [6969874, 7937858, 8005815],
  "bakery-biscuits": [2253636, 2067406, 42064],
  "beauty-hygiene": [4465124, 6463180, 3997955],
  "household-essentials": [4109996, 3997377, 4197482],
  "baby-care": [4239026, 4239209, 4239026],
  "pet-care": [4587971, 4587971, 4587971],
  "kitchen-staples": [6287277, 4110256, 1437203],
  "personal-care": [4465818, 4041392, 6212696],
  "gourmet-world-food": [1279330, 1435899, 1279330],
  "health-wellness": [4465438, 4960344, 3898453],
  "stationery-books": [5415226, 2923156, 414666],
}

async function main() {
  const start = Date.now()
  console.log("Connecting to MongoDB...")
  await connectToDatabase()
  console.log(`Connected (${Date.now() - start}ms)`)

  const categories = await Category.find({}).lean()
  const catIdToSlug: Record<string, string> = {}
  for (const c of categories) {
    const cat = c as any
    catIdToSlug[cat._id.toString()] = cat.slug
  }
  console.log(`Found ${Object.keys(catIdToSlug).length} categories`)

  const products = await Product.find({}).lean()
  console.log(`Found ${products.length} products`)

  let updated = 0
  for (const product of products) {
    const p = product as any
    const catSlug = catIdToSlug[p.category?.toString()]
    if (!catSlug || !categoryImages[catSlug]) {
      console.log(`  SKIP: ${p.name} (no category mapping for ${catSlug})`)
      continue
    }
    const ids = categoryImages[catSlug]
    const idx = updated % ids.length
    const imgId = ids[idx]
    const imgUrl = pexelsUrl(imgId)
    await Product.updateOne(
      { _id: p._id },
      { $set: { images: [imgUrl] } }
    )
    updated++
    console.log(`  [${updated}] ${p.name} → ${catSlug} (pexels:${imgId})`)
  }

  console.log(`\nDone! Updated ${updated} products with Pexels images (${Date.now() - start}ms)`)
  await mongoose.disconnect()
}

main().catch((err) => {
  console.error("Failed:", err)
  process.exit(1)
})
