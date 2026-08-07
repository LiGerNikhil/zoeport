import { DummyJsonProduct, CartCompatibleProduct, USD_TO_INR_RATE, kebabCase } from "./types";

function convertPrice(usd: number): number {
  return Math.round(usd * USD_TO_INR_RATE);
}

function calculateComparePrice(price: number, discountPercentage: number): number {
  if (discountPercentage <= 0) return price;
  const originalPrice = price / (1 - discountPercentage / 100);
  return Math.round(originalPrice);
}

export function transformProduct(apiProduct: DummyJsonProduct): CartCompatibleProduct {
  const priceInr = convertPrice(apiProduct.price);
  const comparePriceInr = convertPrice(calculateComparePrice(apiProduct.price, apiProduct.discountPercentage));

  return {
    _id: `api-${apiProduct.id}`,
    name: apiProduct.title,
    slug: `api-${apiProduct.id}-${kebabCase(apiProduct.title)}`,
    price: priceInr,
    comparePrice: comparePriceInr,
    images: apiProduct.images.length > 0 ? apiProduct.images : [apiProduct.thumbnail],
    stock: apiProduct.stock,
    rating: apiProduct.rating,
    reviewCount: apiProduct.reviews?.length || 0,
    brand: apiProduct.brand,
    category: apiProduct.category,
    tags: apiProduct.tags,
    description: apiProduct.description,
    sku: apiProduct.sku,
    isApiProduct: true,
    availabilityStatus: apiProduct.availabilityStatus,
    returnPolicy: apiProduct.returnPolicy,
    weight: apiProduct.weight,
    dimensions: apiProduct.dimensions,
  };
}

export function transformProducts(apiProducts: DummyJsonProduct[]): CartCompatibleProduct[] {
  return apiProducts.map(transformProduct);
}

export function getCategorySlug(category: string): string {
  return kebabCase(category);
}

export function getCategoryDisplayName(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}