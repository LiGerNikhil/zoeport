import { connectToDatabase } from "@/lib/db/connect";
import { Category } from "@/lib/db/models/category";
import { Product } from "@/lib/db/models/product";
import { Banner } from "@/lib/db/models/banner";
import { BannerCarousel } from "@/components/customer/banner-carousel";
import { CategoryChips } from "@/components/customer/category-chips";
import { ProductShelf } from "@/components/customer/product-shelf";
import { DeliveryStrip } from "@/components/customer/delivery-strip";
import { ValueProps } from "@/components/customer/value-props";
import { PromoBanner } from "@/components/customer/promo-banner";
import { Container } from "@/components/layout/container";
import { TopPicks } from "@/components/customer/top-picks";
import { GlobalFindsSection, GlobalFindsSectionSkeleton } from "@/components/customer/global-finds-section";
import { TopRetailersSection } from "@/components/customer/top-retailers-section";
import { fetchAllProducts, transformProducts, deriveCategories } from "@/lib/dummyjson";
import { Suspense } from "react";

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc));
}

export default async function CustomerHomePage() {
  await connectToDatabase();

  const [rawCategories, rawBanners, rawProducts] = await Promise.all([
    Category.find({ isActive: true })
      .sort({ priorityOrder: 1, order: 1 })
      .lean(),
    Banner.find({ isActive: true }).sort({ order: 1 }).lean(),
    Product.find({ isActive: true, visibility: "published" })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const categories = rawCategories.map(serialize) as any[];
  const banners = rawBanners.map(serialize);
  const products = rawProducts.map(serialize) as any[];

  // Best sellers: products with highest totalSold or isFeatured
  const bestSellers = products
    .filter((p: any) => p.isFeatured || (p.totalSold ?? 0) > 0)
    .sort((a: any, b: any) => (b.totalSold ?? 0) - (a.totalSold ?? 0))
    .slice(0, 12);

  // Deals: products with discount
  const deals = products
    .filter((p: any) => p.comparePrice && p.comparePrice > p.price)
    .sort((a: any, b: any) => {
      const aDisc = ((a.comparePrice - a.price) / a.comparePrice) * 100;
      const bDisc = ((b.comparePrice - b.price) / b.comparePrice) * 100;
      return bDisc - aDisc;
    })
    .slice(0, 12);

  // Top picks: featured or first few products
  const topPicks = products.filter((p: any) => p.isFeatured).slice(0, 8);

  // Shelves per category
  const shelves = categories
    .map((cat: any) => ({
      category: cat,
      products: products.filter(
        (p: any) => p.category?.toString() === cat._id.toString(),
      ),
    }))
    .filter((s: any) => s.products.length > 0);

  return (
    <Container className="space-y-5 py-4 md:space-y-6">
      {/* Delivery promise */}
      <DeliveryStrip />

      {/* Banner carousel */}
      <BannerCarousel banners={banners} />

      {/* Category grid */}
      <section>
        <h2 className="mb-3 text-base font-bold text-foreground">
          Shop by Category
        </h2>
        <CategoryChips categories={categories} />
      </section>

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <ProductShelf title="Best Sellers" products={bestSellers} />
      )}

      {/* Global Finds (DummyJSON API products) */}
      <Suspense fallback={<GlobalFindsSectionSkeleton />}>
        <GlobalFindsServerSection />
      </Suspense>

      {/* Shop with our Top Retailers */}
      <TopRetailersSection products={products} />

      {/* Deals promo + products */}
      {deals.length > 0 && (
        <>
          <PromoBanner variant="deal" />
          <ProductShelf title="Top Deals" products={deals} />
        </>
      )}

      {/* Value props */}
      <ValueProps />

      {/* Category shelves */}
      <div className="space-y-6 md:space-y-8">
        {shelves.map((shelf: any) => (
          <ProductShelf
            key={shelf.category._id as string}
            title={shelf.category.name as string}
            slug={shelf.category.slug as string}
            products={shelf.products as any[]}
          />
        ))}
      </div>

      {/* New arrivals promo */}
      <PromoBanner variant="new" />

      {/* Top picks */}
      {topPicks.length > 0 && <TopPicks products={topPicks} />}

      {/* Empty state */}
      {shelves.length === 0 && bestSellers.length === 0 && (
        <p className="py-20 text-center text-sm text-muted-foreground">
          No products available yet. Check back soon!
        </p>
      )}
    </Container>
  );
}

async function GlobalFindsServerSection() {
  try {
    const apiProducts = await fetchAllProducts();
    const products = transformProducts(apiProducts);
    const categories = deriveCategories(apiProducts);

    return (
      <GlobalFindsSection
        products={products}
        categories={categories}
      />
    );
  } catch {
    return null;
  }
}
