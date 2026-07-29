import { connectToDatabase } from "@/lib/db/connect";
import { Category } from "@/lib/db/models/category";
import { Product } from "@/lib/db/models/product";
import { Banner } from "@/lib/db/models/banner";
import Link from "next/link";
import { BannerCarousel } from "@/components/customer/banner-carousel";
import { CategoryChips } from "@/components/customer/category-chips";
import { ProductShelf } from "@/components/customer/product-shelf";
import { DeliveryStrip } from "@/components/customer/delivery-strip";
import { ValueProps } from "@/components/customer/value-props";
import { PromoBanner } from "@/components/customer/promo-banner";
import { Container } from "@/components/layout/container";
import { TopPicks } from "@/components/customer/top-picks";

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

      {/* Deals promo + products */}
      {deals.length > 0 && (
        <>
          <PromoBanner variant="deal" />
          <ProductShelf title="Top Deals" products={deals} />
        </>
      )}

      {/* Value props */}
      <ValueProps />

      {/* Become a retailer CTA */}
      <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-primary">
              Sell on Zoeport
            </p>
            <h2 className="mt-2 text-xl font-bold text-foreground">
              Grow your store with Zoeport
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Join our retailer network and bring your products to customers
              across the city.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:flex sm:items-center sm:justify-end">
            <Link
              href="/become-a-retailer"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Become a retailer
            </Link>
          </div>
        </div>
      </section>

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
