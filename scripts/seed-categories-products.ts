import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import { connectToDatabase } from "../src/lib/db/connect"
import { Category } from "../src/lib/db/models/category"
import { Product } from "../src/lib/db/models/product"
import mongoose from "mongoose"

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .replace(/^-|-$/g, "")
}

const categoriesData = [
  {
    name: "Fruits & Vegetables",
    slug: "fruits-vegetables",
    description: "Fresh fruits and vegetables sourced directly from farms",
    priorityOrder: 1,
    subCategories: [
      { name: "Fresh Fruits", slug: "fresh-fruits" },
      { name: "Fresh Vegetables", slug: "fresh-vegetables" },
      { name: "Herbs & Exotics", slug: "herbs-exotics" },
    ],
  },
  {
    name: "Dairy & Breakfast",
    slug: "dairy-breakfast",
    description: "Milk, eggs, bread, butter and breakfast essentials",
    priorityOrder: 2,
    subCategories: [
      { name: "Milk & Milk Products", slug: "milk-products" },
      { name: "Bread & Buns", slug: "bread-buns" },
      { name: "Eggs & Butter", slug: "eggs-butter" },
    ],
  },
  {
    name: "Munchies & Snacks",
    slug: "munchies-snacks",
    description: "Chips, namkeen, biscuits and all your snack cravings",
    priorityOrder: 3,
    subCategories: [
      { name: "Chips & Crisps", slug: "chips-crisps" },
      { name: "Namkeen & Snacks", slug: "namkeen-snacks" },
      { name: "Biscuits & Cookies", slug: "biscuits-cookies" },
    ],
  },
  {
    name: "Beverages",
    slug: "beverages",
    description: "Cold drinks, juices, water and energy drinks",
    priorityOrder: 4,
    subCategories: [
      { name: "Soft Drinks", slug: "soft-drinks" },
      { name: "Juices & Health Drinks", slug: "juices-health-drinks" },
      { name: "Water & Energy Drinks", slug: "water-energy-drinks" },
    ],
  },
  {
    name: "Instant & Frozen Food",
    slug: "instant-frozen",
    description: "Instant noodles, frozen meals and ready-to-eat foods",
    priorityOrder: 5,
    subCategories: [
      { name: "Instant Noodles & Pasta", slug: "instant-noodles-pasta" },
      { name: "Frozen Snacks", slug: "frozen-snacks" },
      { name: "Ready to Eat", slug: "ready-to-eat" },
    ],
  },
  {
    name: "Bakery & Biscuits",
    slug: "bakery-biscuits",
    description: "Fresh bakery items, cakes and premium biscuits",
    priorityOrder: 6,
    subCategories: [
      { name: "Cakes & Pastries", slug: "cakes-pastries" },
      { name: "Breads & Buns", slug: "breads-buns" },
      { name: "Premium Biscuits", slug: "premium-biscuits" },
    ],
  },
  {
    name: "Beauty & Hygiene",
    slug: "beauty-hygiene",
    description: "Soaps, shampoos, toothpaste and personal care essentials",
    priorityOrder: 7,
    subCategories: [
      { name: "Bath & Body", slug: "bath-body" },
      { name: "Hair Care", slug: "hair-care" },
      { name: "Oral Care", slug: "oral-care" },
    ],
  },
  {
    name: "Household Essentials",
    slug: "household-essentials",
    description: "Cleaning supplies, detergents and home care products",
    priorityOrder: 8,
    subCategories: [
      { name: "Detergents & Laundry", slug: "detergents-laundry" },
      { name: "Cleaning Supplies", slug: "cleaning-supplies" },
      { name: "Tissues & Disposables", slug: "tissues-disposables" },
    ],
  },
  {
    name: "Baby Care",
    slug: "baby-care",
    description: "Diapers, wipes, baby food and nursery essentials",
    priorityOrder: 9,
    subCategories: [
      { name: "Diapers & Wipes", slug: "diapers-wipes" },
      { name: "Baby Food & Formula", slug: "baby-food-formula" },
      { name: "Baby Bath & Skincare", slug: "baby-bath-skincare" },
    ],
  },
  {
    name: "Pet Care",
    slug: "pet-care",
    description: "Pet food, treats and accessories for your furry friends",
    priorityOrder: 10,
    subCategories: [
      { name: "Dog Food", slug: "dog-food" },
      { name: "Cat Food", slug: "cat-food" },
      { name: "Pet Accessories", slug: "pet-accessories" },
    ],
  },
  {
    name: "Kitchen Staples",
    slug: "kitchen-staples",
    description: "Cooking oils, spices, rice, dal and everyday essentials",
    priorityOrder: 11,
    subCategories: [
      { name: "Cooking Oils & Ghee", slug: "cooking-oils" },
      { name: "Rice & Grains", slug: "rice-grains" },
      { name: "Spices & Masalas", slug: "spices-masalas" },
    ],
  },
  {
    name: "Personal Care",
    slug: "personal-care",
    description: "Deodorants, lotions, creams and grooming essentials",
    priorityOrder: 12,
    subCategories: [
      { name: "Deodorants & Perfumes", slug: "deodorants-perfumes" },
      { name: "Body Lotions & Creams", slug: "body-lotions-creams" },
      { name: "Face Care", slug: "face-care" },
    ],
  },
  {
    name: "Gourmet & World Food",
    slug: "gourmet-world-food",
    description: "Premium imported foods, sauces and gourmet ingredients",
    priorityOrder: 13,
    subCategories: [
      { name: "Sauces & Dips", slug: "sauces-dips" },
      { name: "Pasta & Italian", slug: "pasta-italian" },
      { name: "International Cuisines", slug: "international-cuisines" },
    ],
  },
  {
    name: "Health & Wellness",
    slug: "health-wellness",
    description: "Vitamins, supplements, protein powders and health foods",
    priorityOrder: 14,
    subCategories: [
      { name: "Vitamins & Supplements", slug: "vitamins-supplements" },
      { name: "Protein & Fitness", slug: "protein-fitness" },
      { name: "Health Foods", slug: "health-foods" },
    ],
  },
  {
    name: "Stationery & Books",
    slug: "stationery-books",
    description: "Pens, notebooks, art supplies and reading materials",
    priorityOrder: 15,
    subCategories: [
      { name: "Pens & Pencils", slug: "pens-pencils" },
      { name: "Notebooks & Diaries", slug: "notebooks-diaries" },
      { name: "Art & Craft", slug: "art-craft" },
    ],
  },
]

const productsByCategory: Record<string, Array<{
  name: string
  description: string
  unit: string
  price: number
  comparePrice?: number
  stock: number
  tags: string[]
  brand: string
}>> = {
  "fruits-vegetables": [
    { name: "Fresh Red Apples (1kg)", description: "Juicy and crisp red apples sourced from Himachal Pradesh", unit: "kg", price: 120, comparePrice: 150, stock: 100, tags: ["apple", "fruit", "fresh"], brand: "FreshFarm" },
    { name: "Ripe Bananas (dozen)", description: "Naturally ripened bananas, rich in potassium", unit: "dozen", price: 60, comparePrice: 75, stock: 150, tags: ["banana", "fruit", "potassium"], brand: "FreshFarm" },
    { name: "Fresh Tomatoes (1kg)", description: "Vine-ripened tomatoes, perfect for cooking and salads", unit: "kg", price: 40, comparePrice: 50, stock: 200, tags: ["tomato", "vegetable", "salad"], brand: "GreenValley" },
  ],
  "dairy-breakfast": [
    { name: "Fresh Cow Milk (1L)", description: "Pure and fresh cow milk, pasteurized for safety", unit: "L", price: 60, comparePrice: 68, stock: 200, tags: ["milk", "dairy", "fresh"], brand: "Amul" },
    { name: "Farm Fresh Eggs (12-pack)", description: "Free-range farm eggs, rich in protein", unit: "pack", price: 75, comparePrice: 85, stock: 180, tags: ["eggs", "protein", "dairy"], brand: "FarmFresh" },
    { name: "Whole Wheat Bread (400g)", description: "Soft and healthy whole wheat bread", unit: "piece", price: 35, comparePrice: 42, stock: 120, tags: ["bread", "wheat", "bakery"], brand: "Britannia" },
  ],
  "munchies-snacks": [
    { name: "Lay's Classic Salted Chips (52g)", description: "Crispy and lightly salted potato chips", unit: "piece", price: 20, stock: 300, tags: ["chips", "snack", "crispy"], brand: "Lay's" },
    { name: "Dark Fantasy Choco Biscuits (150g)", description: "Crunchy biscuits with creamy chocolate filling", unit: "piece", price: 30, stock: 250, tags: ["biscuit", "chocolate", "snack"], brand: "Sunfeast" },
    { name: "Haldiram's Aloo Bhujia (200g)", description: "Crispy spicy namkeen, a classic Indian snack", unit: "piece", price: 40, comparePrice: 50, stock: 200, tags: ["namkeen", "spicy", "snack"], brand: "Haldiram" },
  ],
  "beverages": [
    { name: "Coca-Cola Soft Drink (750ml)", description: "Refreshing carbonated soft drink", unit: "piece", price: 40, comparePrice: 45, stock: 250, tags: ["cola", "cold-drink", "refreshment"], brand: "Coca-Cola" },
    { name: "Real Mixed Fruit Juice (1L)", description: "Real fruit juice with no added preservatives", unit: "piece", price: 95, comparePrice: 110, stock: 150, tags: ["juice", "fruit", "healthy"], brand: "Real" },
    { name: "Bisleri Packaged Water (1L)", description: "Pure and safe mineral drinking water", unit: "piece", price: 20, comparePrice: 25, stock: 500, tags: ["water", "mineral", "pure"], brand: "Bisleri" },
  ],
  "instant-frozen": [
    { name: "Maggi Masala Noodles (12-pack)", description: "Instant noodles with the classic masala taste", unit: "pack", price: 140, comparePrice: 168, stock: 180, tags: ["noodles", "instant", "maggi"], brand: "Nestlé" },
    { name: "McCain Frozen Veg Pizza", description: "Ready-to-bake vegetable pizza with mozzarella", unit: "piece", price: 199, comparePrice: 249, stock: 80, tags: ["pizza", "frozen", "snack"], brand: "McCain" },
    { name: "MTR Idli/Dosa Batter (1kg)", description: "Fermented batter for soft idlis and crispy dosas", unit: "piece", price: 80, comparePrice: 95, stock: 100, tags: ["idli", "dosa", "batter"], brand: "MTR" },
  ],
  "bakery-biscuits": [
    { name: "Britannia Good Day Cashew Biscuits (150g)", description: "Buttery biscuits with crunchy cashew pieces", unit: "piece", price: 35, comparePrice: 40, stock: 250, tags: ["biscuit", "cashew", "buttery"], brand: "Britannia" },
    { name: "Brown Bread (400g)", description: "Healthy brown bread rich in fiber", unit: "piece", price: 45, comparePrice: 52, stock: 120, tags: ["bread", "brown", "healthy"], brand: "Modern" },
    { name: "Fresh Pineapple Cake Slice", description: "Soft and fluffy pineapple-flavored cake slice", unit: "piece", price: 30, comparePrice: 40, stock: 60, tags: ["cake", "pineapple", "bakery"], brand: "Monginis" },
  ],
  "beauty-hygiene": [
    { name: "Lux Soap - Soft Glow (100g)", description: "Luxury bath soap for soft and glowing skin", unit: "piece", price: 35, comparePrice: 40, stock: 200, tags: ["soap", "bath", "skincare"], brand: "Lux" },
    { name: "Clinic Plus Strong & Long Shampoo (200ml)", description: "Nourishing shampoo for strong and long hair", unit: "piece", price: 120, comparePrice: 145, stock: 150, tags: ["shampoo", "hair", "nourishing"], brand: "Clinic Plus" },
    { name: "Colgate Strong Teeth Toothpaste (100g)", description: "Fluoride toothpaste for cavity protection", unit: "piece", price: 85, comparePrice: 100, stock: 300, tags: ["toothpaste", "oral", "fresh"], brand: "Colgate" },
  ],
  "household-essentials": [
    { name: "Surf Excel Easy Wash Detergent (1kg)", description: "Powerful detergent for stain-free clothes", unit: "piece", price: 180, comparePrice: 210, stock: 150, tags: ["detergent", "laundry", "cleaning"], brand: "Surf Excel" },
    { name: "Harpic Power Plus Toilet Cleaner (500ml)", description: "Disinfectant toilet cleaner with power foam", unit: "piece", price: 75, comparePrice: 95, stock: 120, tags: ["cleaner", "toilet", "disinfectant"], brand: "Harpic" },
    { name: "Soft Touch Facial Tissues (6-pack)", description: "Soft and absorbent facial tissues", unit: "pack", price: 95, comparePrice: 110, stock: 100, tags: ["tissue", "soft", "facial"], brand: "Soft Touch" },
  ],
  "baby-care": [
    { name: "Pampers Premium Diapers (Medium, 36-pack)", description: "Ultra-soft diapers with snug fit for active babies", unit: "pack", price: 499, comparePrice: 599, stock: 80, tags: ["diapers", "baby", "premium"], brand: "Pampers" },
    { name: "Huggies Natural Wipes (80-pack)", description: "Gentle baby wipes with natural ingredients", unit: "piece", price: 180, comparePrice: 210, stock: 100, tags: ["wipes", "baby", "gentle"], brand: "Huggies" },
    { name: "Nestlé Cerelac Wheat Baby Food (300g)", description: "Nutritious wheat-based baby food with milk", unit: "piece", price: 220, comparePrice: 250, stock: 90, tags: ["baby", "food", "cerelac"], brand: "Nestlé" },
  ],
  "pet-care": [
    { name: "Pedigree Adult Dry Dog Food (1kg)", description: "Balanced nutrition for adult dogs", unit: "piece", price: 320, comparePrice: 380, stock: 60, tags: ["dog", "food", "pedigree"], brand: "Pedigree" },
    { name: "Whiskas Ocean Fish Cat Food (400g)", description: "Delicious ocean fish flavored cat food", unit: "piece", price: 210, comparePrice: 250, stock: 70, tags: ["cat", "food", "fish"], brand: "Whiskas" },
    { name: "Pet Munchies Chicken Treats (150g)", description: "Crunchy chicken-flavored treats for dogs", unit: "piece", price: 120, comparePrice: 145, stock: 80, tags: ["treats", "dog", "chicken"], brand: "Pet Munchies" },
  ],
  "kitchen-staples": [
    { name: "Fortune Sunflower Oil (1L)", description: "Pure sunflower cooking oil for healthy meals", unit: "piece", price: 165, comparePrice: 195, stock: 120, tags: ["oil", "cooking", "sunflower"], brand: "Fortune" },
    { name: "Tata Salt (1kg)", description: "Vacuum-evaporated iodized salt", unit: "piece", price: 25, comparePrice: 30, stock: 300, tags: ["salt", "iodized", "cooking"], brand: "Tata" },
    { name: "India Gate Basmati Rice (1kg)", description: "Premium quality long-grain basmati rice", unit: "piece", price: 120, comparePrice: 145, stock: 150, tags: ["rice", "basmati", "premium"], brand: "India Gate" },
  ],
  "personal-care": [
    { name: "Dove Men+Care Deodorant (150ml)", description: "24-hour freshness deodorant for men", unit: "piece", price: 225, comparePrice: 265, stock: 100, tags: ["deodorant", "men", "fresh"], brand: "Dove" },
    { name: "Nivea Body Lotion - Aloe Vera (200ml)", description: "Hydrating body lotion with aloe vera", unit: "piece", price: 199, comparePrice: 249, stock: 80, tags: ["lotion", "body", "aloe"], brand: "Nivea" },
    { name: "Lakmé Perfect Radiance Face Cream (50g)", description: "Day cream for radiant and glowing skin", unit: "piece", price: 185, comparePrice: 215, stock: 90, tags: ["cream", "face", "skincare"], brand: "Lakmé" },
  ],
  "gourmet-world-food": [
    { name: "Kissan Tomato Ketchup (500g)", description: "Thick and rich tomato ketchup", unit: "piece", price: 65, comparePrice: 80, stock: 200, tags: ["ketchup", "sauce", "tomato"], brand: "Kissan" },
    { name: "Barilla Penne Pasta (500g)", description: "Premium Italian penne pasta", unit: "piece", price: 110, comparePrice: 135, stock: 80, tags: ["pasta", "italian", "penne"], brand: "Barilla" },
    { name: "Maggie Hot & Sweet Sauce (250g)", description: "Tangy and spicy hot & sweet sauce", unit: "piece", price: 55, comparePrice: 65, stock: 150, tags: ["sauce", "spicy", "sweet"], brand: "Maggi" },
  ],
  "health-wellness": [
    { name: "Zincovit Multivitamin Tablets (30-pack)", description: "Daily multivitamin for overall wellness", unit: "piece", price: 95, comparePrice: 120, stock: 100, tags: ["vitamins", "health", "multivitamin"], brand: "Zincovit" },
    { name: "MuscleBlaze Whey Protein (500g)", description: "Premium whey protein for muscle building", unit: "piece", price: 899, comparePrice: 1099, stock: 50, tags: ["protein", "fitness", "whey"], brand: "MuscleBlaze" },
    { name: "Raw Pressery Cold Pressed Juice (1L)", description: "Cold-pressed juice with no added sugar", unit: "piece", price: 150, comparePrice: 175, stock: 70, tags: ["juice", "cold-pressed", "healthy"], brand: "Raw Pressery" },
  ],
  "stationery-books": [
    { name: "Parker Vector Fountain Pen", description: "Smooth writing fountain pen with fine nib", unit: "piece", price: 295, comparePrice: 350, stock: 60, tags: ["pen", "fountain", "writing"], brand: "Parker" },
    { name: "Classmate Premium Notebook (192 pages)", description: "High-quality ruled notebook for notes", unit: "piece", price: 75, comparePrice: 95, stock: 150, tags: ["notebook", "writing", "school"], brand: "Classmate" },
    { name: "Faber-Castell Watercolor Set (24 colors)", description: "Vibrant watercolor paints for artists", unit: "piece", price: 345, comparePrice: 420, stock: 40, tags: ["art", "watercolor", "craft"], brand: "Faber-Castell" },
  ],
}

async function main() {
  const start = Date.now()
  console.log("Connecting to MongoDB...")
  await connectToDatabase()
  console.log(`Connected (${Date.now() - start}ms)`)

  const createdCategories: Record<string, string> = {}

  for (const catData of categoriesData) {
    const existing = await Category.findOne({ slug: catData.slug })
    if (existing) {
      console.log(`Category exists: ${catData.name} (${existing._id})`)
      createdCategories[catData.slug] = existing._id.toString()
      if (catData.subCategories.length > 0) {
        await Category.updateOne(
          { _id: existing._id },
          { $set: { subCategories: catData.subCategories } }
        )
        console.log(`  Updated sub-categories for ${catData.name}`)
      }
    } else {
      const cat = await Category.create({
        name: catData.name,
        slug: catData.slug,
        description: catData.description,
        priorityOrder: catData.priorityOrder,
        isActive: true,
        subCategories: catData.subCategories,
      })
      console.log(`Created category: ${catData.name} (${cat._id})`)
      createdCategories[catData.slug] = cat._id.toString()
    }
  }

  let totalProducts = 0
  for (const [catSlug, products] of Object.entries(productsByCategory)) {
    const catId = createdCategories[catSlug]
    if (!catId) {
      console.log(`  SKIP: category ${catSlug} not found`)
      continue
    }

    for (const prod of products) {
      const slug = slugify(prod.name)
      const existing = await Product.findOne({ slug })
      if (existing) {
        console.log(`  Product exists: ${prod.name}`)
        continue
      }

      await Product.create({
        name: prod.name,
        slug,
        description: prod.description,
        unit: prod.unit,
        category: catId,
        price: prod.price,
        comparePrice: prod.comparePrice,
        stock: prod.stock,
        tags: prod.tags,
        brand: prod.brand,
        isActive: true,
        isFeatured: prod.price < 100,
        images: [],
        shortDescription: prod.description,
        deliveryTime: "10-20 mins",
        codAvailable: true,
        approvalStatus: "approved",
        visibility: "published",
      })
      totalProducts++
      console.log(`  Created product: ${prod.name}`)
    }
  }

  console.log(`\nDone! Created ${Object.keys(createdCategories).length} categories and ${totalProducts} products (${Date.now() - start}ms)`)
  await mongoose.disconnect()
}

main().catch((err) => {
  console.error("Failed:", err)
  process.exit(1)
})
