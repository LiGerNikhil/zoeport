import { connectToDatabase } from "@/lib/db/connect";
import { fetchAllProducts, transformProducts, deriveCategories } from "@/lib/dummyjson";
import { GlobalFindsPageClient } from "./global-finds-client";
import { GlobalFindsPageSkeleton } from "./global-finds-skeleton";
import { Suspense } from "react";

export default async function GlobalFindsPage() {
  await connectToDatabase();

  const apiProducts = await fetchAllProducts();
  const products = transformProducts(apiProducts);
  const categories = deriveCategories(apiProducts);

  return (
    <Suspense fallback={<GlobalFindsPageSkeleton />}>
      <GlobalFindsPageClient initialProducts={products} initialCategories={categories} />
    </Suspense>
  );
}