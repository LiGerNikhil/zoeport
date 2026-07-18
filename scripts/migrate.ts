import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import mongoose from "mongoose"
import { connectToDatabase } from "../src/lib/db/connect"
import { User } from "../src/lib/db/models/user"
import { Category } from "../src/lib/db/models/category"
import { Product } from "../src/lib/db/models/product"
import { Order } from "../src/lib/db/models/order"
import { Banner } from "../src/lib/db/models/banner"

async function seed() {
  const start = Date.now()
  console.log("⏳ Connecting to MongoDB...")
  await connectToDatabase()
  console.log(`✅ Connected (${Date.now() - start}ms)`)

  /* ── Drop existing collections for clean seed ── */
  const collections = ["users", "categories", "products", "orders", "banners"]
  for (const name of collections) {
    const exists = await mongoose.connection.db
      ?.listCollections({ name })
      .hasNext()
    if (exists) {
      await mongoose.connection.db?.dropCollection(name)
      console.log(`  Dropped collection: ${name}`)
    }
  }

  /* ── Categories ── */
  const categories = await Category.insertMany([
    { name: "Electronics", slug: "electronics", description: "Gadgets and devices", order: 1 },
    { name: "Clothing", slug: "clothing", description: "Apparel and accessories", order: 2 },
    { name: "Home & Garden", slug: "home-garden", description: "Household items", order: 3 },
  ])
  console.log(`  Seeded ${categories.length} categories`)

  /* ── Products ── */
  const products = await Product.insertMany([
    {
      name: "Wireless Headphones",
      slug: "wireless-headphones",
      category: categories[0]._id,
      price: 79.99,
      comparePrice: 99.99,
      stock: 50,
      isFeatured: true,
      tags: ["audio", "wireless", "bluetooth"],
    },
    {
      name: "Cotton T-Shirt",
      slug: "cotton-tshirt",
      category: categories[1]._id,
      price: 24.99,
      stock: 200,
      isFeatured: true,
      tags: ["casual", "cotton"],
    },
    {
      name: "Desk Lamp",
      slug: "desk-lamp",
      category: categories[2]._id,
      price: 39.99,
      comparePrice: 49.99,
      stock: 30,
      tags: ["lighting", "office"],
    },
  ])
  console.log(`  Seeded ${products.length} products`)

  /* ── Users ── */
  const users = await User.insertMany([
    {
      name: "Admin User",
      email: "admin@zoeport.com",
      password: "$2a$10$placeholder", // Replace with hashed password
      role: "admin",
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
    },
    {
      name: "Jane Customer",
      email: "jane@example.com",
      password: "$2a$10$placeholder",
      role: "customer",
      addresses: [
        {
          fullName: "Jane Customer",
          street: "456 Oak Ave",
          city: "Los Angeles",
          state: "CA",
          zip: "90001",
          country: "US",
          isDefault: true,
          label: "Home",
        },
      ],
    },
  ])
  console.log(`  Seeded ${users.length} users`)

  /* ── Orders ── */
  const orders = await Order.insertMany([
    {
      orderNumber: "ORD-001",
      user: users[1]._id,
      items: [
        {
          product: products[0]._id,
          name: products[0].name,
          price: products[0].price,
          quantity: 1,
        },
      ],
      shippingAddress: users[1].addresses[0],
      paymentStatus: "paid",
      orderStatus: "delivered",
      subtotal: 79.99,
      tax: 6.40,
      shipping: 5.00,
      total: 91.39,
    },
  ])
  console.log(`  Seeded ${orders.length} orders`)

  /* ── Banners ── */
  const banners = await Banner.insertMany([
    {
      title: "Summer Sale",
      subtitle: "Up to 50% off on electronics",
      image: "/images/banners/summer.jpg",
      link: "/products?category=electronics",
      order: 1,
    },
    {
      title: "New Arrivals",
      subtitle: "Check out the latest collection",
      image: "/images/banners/new-arrivals.jpg",
      link: "/products?sort=newest",
      order: 2,
    },
  ])
  console.log(`  Seeded ${banners.length} banners`)

  console.log(`\n✅ Seed complete (${Date.now() - start}ms total)`)
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err)
  process.exit(1)
})
