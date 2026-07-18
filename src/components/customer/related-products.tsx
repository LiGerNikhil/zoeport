import { ProductCard } from "./product-card"

interface RelatedProduct {
  _id: string
  name: string
  price: number
  comparePrice?: number | null
  images: string[]
  stock: number
}

interface RelatedProductsProps {
  products: RelatedProduct[]
  title?: string
}

export function RelatedProducts({
  products,
  title = "Related Products",
}: RelatedProductsProps) {
  if (products.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-base font-bold">{title}</h2>
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-3">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
