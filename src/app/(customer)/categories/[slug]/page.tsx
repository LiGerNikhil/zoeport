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

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h1 className="text-xl font-bold">{(category as any).name}</h1>
      </div>

      <CategoryProducts
        slug={slug}
        initialSubs={subs}
        initialProducts={products}
      />
    </Container>
  )
}
