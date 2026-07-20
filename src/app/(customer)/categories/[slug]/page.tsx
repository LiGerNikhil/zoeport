import { connectToDatabase } from "@/lib/db/connect"
import { Category } from "@/lib/db/models/category"
import { Product } from "@/lib/db/models/product"
import { Container } from "@/components/layout/container"
import { CategoryProducts } from "@/components/customer/category-products"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  await connectToDatabase()

  const category = await Category.findOne({ slug, isActive: true }).lean()
  if (!category) {
    return (
      <Container className="py-20 text-center text-sm text-muted-foreground">
        Category not found
      </Container>
    )
  }

  const cat = serialize(category)

  const subs = cat.subCategories ?? []

  const rawProducts = await Product.find({ category: cat._id, isActive: true })
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(50)
    .lean()

  const products = rawProducts.map(serialize)

  const catName = (category as any).name
  const catDesc = (category as any).description ?? ""

  return (
    <Container className="py-3 md:py-4">
      <div className="mb-3 md:mb-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-lg md:text-xl font-bold">{catName}</h1>
            {catDesc && (
              <p className="mt-0.5 text-xs md:text-sm text-muted-foreground line-clamp-2">
                {catDesc}
              </p>
            )}
          </div>
        </div>
      </div>

      <CategoryProducts
        slug={slug}
        initialSubs={subs}
        initialProducts={products}
      />
    </Container>
  )
}
