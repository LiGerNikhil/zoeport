export interface TopRetailer {
  id: string
  name: string
  businessName: string
  tagline: string
  location: string
  rating: number
  reviewCount: number
  accent: string
  initials: string
}

export const TOP_RETAILERS: TopRetailer[] = [
  {
    id: "greenleaf",
    name: "Ramesh Agarwal",
    businessName: "GreenLeaf Organics",
    tagline: "Farm-fresh organic staples",
    location: "Bengaluru, Karnataka",
    rating: 4.8,
    reviewCount: 1240,
    accent: "from-emerald-500 to-teal-700",
    initials: "GL",
  },
  {
    id: "technova",
    name: "Priya Sharma",
    businessName: "TechNova Electronics",
    tagline: "Gadgets & smart devices",
    location: "Mumbai, Maharashtra",
    rating: 4.7,
    reviewCount: 986,
    accent: "from-sky-500 to-indigo-700",
    initials: "TN",
  },
  {
    id: "royalcraft",
    name: "Arjun Mehta",
    businessName: "RoyalCraft Home",
    tagline: "Premium home & kitchenware",
    location: "Jaipur, Rajasthan",
    rating: 4.9,
    reviewCount: 1562,
    accent: "from-amber-500 to-orange-700",
    initials: "RC",
  },
  {
    id: "urbanspice",
    name: "Kavita Rao",
    businessName: "UrbanSpice Foods",
    tagline: "Authentic gourmet pantry",
    location: "Hyderabad, Telangana",
    rating: 4.6,
    reviewCount: 731,
    accent: "from-rose-500 to-pink-700",
    initials: "US",
  },
  {
    id: "zenliving",
    name: "Vikram Nair",
    businessName: "ZenLiving Essentials",
    tagline: "Everyday living essentials",
    location: "Kochi, Kerala",
    rating: 4.5,
    reviewCount: 512,
    accent: "from-violet-500 to-purple-700",
    initials: "ZL",
  },
]

const PRODUCTS_PER_RETAILER = 5

export interface RetailerProduct {
  _id: string
  name: string
  slug?: string
  price: number
  comparePrice?: number | null
  images: string[]
  stock: number
  brand?: string
  rating?: number
  reviewCount?: number
}

export function distributeRetailerProducts<T extends RetailerProduct>(
  products: T[],
): { retailer: TopRetailer; products: T[] }[] {
  const available = products.filter((p) => p.images?.length > 0)
  return TOP_RETAILERS.map((retailer, i) => {
    const slice = available.slice(
      i * PRODUCTS_PER_RETAILER,
      (i + 1) * PRODUCTS_PER_RETAILER,
    )
    return { retailer, products: slice }
  }).filter((group) => group.products.length > 0)
}
