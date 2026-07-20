import { connectToDatabase } from "@/lib/db/connect"
import { Category } from "@/lib/db/models/category"
import { Product } from "@/lib/db/models/product"
import { Banner } from "@/lib/db/models/banner"
import { BannerCarousel } from "@/components/customer/banner-carousel"
import { CategoryChips } from "@/components/customer/category-chips"
import { ProductShelf } from "@/components/customer/product-shelf"
import { Container } from "@/components/layout/container"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export default async function CustomerHomePage() {
  await connectToDatabase()

  const [rawCategories, rawBanners, rawProducts] = await Promise.all([
    Category.find({ isActive: true }).sort({ order: 1 }).lean(),
    Banner.find({ isActive: true }).sort({ order: 1 }).lean(),
    Product.find({ isActive: true }).sort({ createdAt: -1 }).lean(),
  ])

  const categories = rawCategories.map(serialize)
  const banners = rawBanners.map(serialize)
  const products = rawProducts.map(serialize)

  const shelves = (categories as any[])
    .map((cat: any) => ({
      category: cat,
      products: (products as any[]).filter(
        (p: any) => p.category?.toString() === cat._id.toString(),
      ),
    }))
    .filter((s: any) => s.products.length > 0)

  return (
    <Container className="space-y-6 py-4">
      {/* Banner carousel */}
      <BannerCarousel banners={banners} />

      {/* Category grid */}
      <section>
        <h2 className="mb-3 text-base font-bold text-foreground">Shop by Category</h2>
        <CategoryChips categories={categories} />
      </section>

      {/* Product shelves */}
      <div className="space-y-8">
        {shelves.map((shelf) => (
          <ProductShelf
            key={shelf.category._id as string}
            title={shelf.category.name as string}
            slug={shelf.category.slug as string}
            products={shelf.products as any[]}
          />
        ))}
      </div>

      {shelves.length === 0 && (
        <p className="py-20 text-center text-sm text-muted-foreground">
          No products available yet. Check back soon!
        </p>
      )}
    </Container>
  )
}
