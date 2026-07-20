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
        {/* Mobile: stacked layout */}
        <div className="md:hidden">
          <ProductGallery
            images={(product.images as string[]) ?? []}
            name={product.name as string}
          />
          <Container className="space-y-5 pt-5">
            <ProductInfo
              name={product.name as string}
              price={product.price as number}
              comparePrice={(product.comparePrice as number) ?? null}
              description={(product.description as string) ?? null}
              stock={product.stock as number}
              unit={(product.unit as string) ?? null}
            />
            <RelatedProducts products={relatedProducts as any[]} />
          </Container>
        </div>

        {/* Desktop: side-by-side layout */}
        <div className="hidden md:block">
          <Container>
            <div className="grid grid-cols-2 gap-8 pt-6">
              {/* Gallery — contained, no bleed */}
              <div className="rounded-2xl overflow-hidden bg-surface">
                <ProductGallery
                  images={(product.images as string[]) ?? []}
                  name={product.name as string}
                />
              </div>

              {/* Info */}
              <div className="space-y-5">
                <ProductInfo
                  name={product.name as string}
                  price={product.price as number}
                  comparePrice={(product.comparePrice as number) ?? null}
                  description={(product.description as string) ?? null}
                  stock={product.stock as number}
                  unit={(product.unit as string) ?? null}
                />
              </div>
            </div>

            {/* Related */}
            <div className="mt-10">
              <RelatedProducts products={relatedProducts as any[]} />
            </div>
          </Container>
        </div>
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
