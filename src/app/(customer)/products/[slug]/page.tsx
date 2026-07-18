import { connectToDatabase } from "@/lib/db/connect"
import { Product } from "@/lib/db/models/product"
import { Container } from "@/components/layout/container"
import { ProductGallery } from "@/components/customer/product-gallery"
import { ProductInfo } from "@/components/customer/product-info"
import { StickyAddBar } from "@/components/customer/sticky-add-bar"
import { RelatedProducts } from "@/components/customer/related-products"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  await connectToDatabase()

  const rawProduct = await Product.findOne({ slug, isActive: true }).lean()
  if (!rawProduct) {
    return (
      <Container className="py-20 text-center text-sm text-muted-foreground">
        Product not found
      </Container>
    )
  }

  const product = serialize(rawProduct) as Record<string, unknown>

  const rawRelated = await Product.find({
    category: (rawProduct as any).category,
    _id: { $ne: rawProduct._id },
    isActive: true,
  })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean()

  const relatedProducts = rawRelated.map(serialize)

  return (
    <>
      <article className="pb-28">
        {/* Gallery — bleeds edge-to-edge */}
        <ProductGallery
          images={(product.images as string[]) ?? []}
          name={product.name as string}
        />

        <Container className="space-y-5 pt-5">
          {/* Info block */}
          <ProductInfo
            name={product.name as string}
            price={product.price as number}
            comparePrice={(product.comparePrice as number) ?? null}
            description={(product.description as string) ?? null}
            stock={product.stock as number}
            unit={(product.unit as string) ?? null}
          />

          {/* Related */}
          <RelatedProducts products={relatedProducts as any[]} />
        </Container>
      </article>

      {/* Sticky bottom bar */}
      <StickyAddBar
        productId={product._id as string}
        name={product.name as string}
        price={product.price as number}
        image={(product.images as string[])?.[0]}
      />
    </>
  )
}
