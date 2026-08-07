import { DummyJsonProduct, DummyCategory } from "./types";
import { getCategorySlug, getCategoryDisplayName } from "./transform";

const CATEGORY_IMAGES: Record<string, string> = {
  beauty: "https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=400",
  fragrances: "https://images.pexels.com/photos/1190829/pexels-photo-1190829.jpeg?auto=compress&cs=tinysrgb&w=400",
  furniture: "https://images.pexels.com/photos/276583/pexels-photo-276583.jpeg?auto=compress&cs=tinysrgb&w=400",
  groceries: "https://images.pexels.com/photos/264674/pexels-photo-264674.jpeg?auto=compress&cs=tinysrgb&w=400",
  "home-decoration": "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400",
  "kitchen-accessories": "https://images.pexels.com/photos/4108904/pexels-photo-4108904.jpeg?auto=compress&cs=tinysrgb&w=400",
  laptops: "https://images.pexels.com/photos/812264/pexels-photo-812264.jpeg?auto=compress&cs=tinysrgb&w=400",
  "mens-shirts": "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=400",
  "mens-shoes": "https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=400",
  "mens-watches": "https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=400",
  "mobile-accessories": "https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg?auto=compress&cs=tinysrgb&w=400",
  motorcycles: "https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=400",
  "skin-care": "https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=400",
  smartphones: "https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=400",
  "sports-accessories": "https://images.pexels.com/photos/863988/pexels-photo-863988.jpeg?auto=compress&cs=tinysrgb&w=400",
  "sunglasses": "https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=400",
  "tablets": "https://images.pexels.com/photos/1334597/pexels-photo-1334597.jpeg?auto=compress&cs=tinysrgb&w=400",
  "tops": "https://images.pexels.com/photos/5349541/pexels-photo-5349541.jpeg?auto=compress&cs=tinysrgb&w=400",
  "vehicle-accessories": "https://images.pexels.com/photos/1149137/pexels-photo-1149137.jpeg?auto=compress&cs=tinysrgb&w=400",
  "womens-bags": "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=400",
  "womens-dresses": "https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg?auto=compress&cs=tinysrgb&w=400",
  "womens-jewellery": "https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=400",
  "womens-shoes": "https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg?auto=compress&cs=tinysrgb&w=400",
  "womens-watches": "https://images.pexels.com/photos/1207445/pexels-photo-1207445.jpeg?auto=compress&cs=tinysrgb&w=400",
};

const DEFAULT_CATEGORY_IMAGE = "https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=400";

export function deriveCategories(products: DummyJsonProduct[]): DummyCategory[] {
  const categoryMap = new Map<string, { count: number; sampleImage?: string }>();

  for (const product of products) {
    const existing = categoryMap.get(product.category) || { count: 0 };
    existing.count += 1;
    if (!existing.sampleImage && product.thumbnail) {
      existing.sampleImage = product.thumbnail;
    }
    categoryMap.set(product.category, existing);
  }

  return Array.from(categoryMap.entries())
    .map(([category, { count, sampleImage }]) => ({
      slug: getCategorySlug(category),
      name: getCategoryDisplayName(category),
      count,
      image: CATEGORY_IMAGES[category.toLowerCase()] || sampleImage || DEFAULT_CATEGORY_IMAGE,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getCategoryImage(categorySlug: string): string {
  const normalized = categorySlug.toLowerCase().replace(/-/g, "");
  for (const [key, image] of Object.entries(CATEGORY_IMAGES)) {
    if (key.toLowerCase().replace(/-/g, "") === normalized) {
      return image;
    }
  }
  return DEFAULT_CATEGORY_IMAGE;
}