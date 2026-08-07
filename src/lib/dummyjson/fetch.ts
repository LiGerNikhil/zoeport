import { DummyJsonProduct, DummyJsonResponse } from "./types";

const API_URL = "https://dummyjson.com/products?limit=194";
const FALLBACK_PATH = "src/lib/dummyjson/fallback-products.json";
const CACHE_DURATION = 60 * 60 * 1000; // 60 minutes

let memoryCache: { data: DummyJsonProduct[]; timestamp: number } | null = null;

async function fetchFromApi(): Promise<DummyJsonProduct[]> {
  const res = await fetch(API_URL, {
    next: { revalidate: 3600 }, // ISR: 60 minutes
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`DummyJSON API error: ${res.status}`);
  }

  const json: DummyJsonResponse = await res.json();
  return json.products;
}

async function fetchFromFallback(): Promise<DummyJsonProduct[]> {
  try {
    const fs = await import("fs/promises");
    const path = await import("path");
    const filePath = path.join(process.cwd(), FALLBACK_PATH);
    const content = await fs.readFile(filePath, "utf-8");
    const json: DummyJsonResponse = JSON.parse(content);
    return json.products;
  } catch {
    return [];
  }
}

export async function fetchAllProducts(): Promise<DummyJsonProduct[]> {
  // Check memory cache first (for same request cycle)
  if (memoryCache && Date.now() - memoryCache.timestamp < CACHE_DURATION) {
    return memoryCache.data;
  }

  try {
    const products = await fetchFromApi();
    memoryCache = { data: products, timestamp: Date.now() };
    return products;
  } catch (apiError) {
    console.warn("DummyJSON API failed, trying fallback:", apiError);
    const fallbackProducts = await fetchFromFallback();
    if (fallbackProducts.length > 0) {
      memoryCache = { data: fallbackProducts, timestamp: Date.now() };
      return fallbackProducts;
    }
    throw new Error("Both API and fallback failed");
  }
}

export async function getProductById(id: string): Promise<DummyJsonProduct | null> {
  const products = await fetchAllProducts();
  return products.find((p) => p.id.toString() === id) || null;
}

export async function getProductsByCategory(category: string): Promise<DummyJsonProduct[]> {
  const products = await fetchAllProducts();
  return products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
}