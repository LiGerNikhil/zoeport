import { RetailerProductForm } from "@/components/retailer/retailer-product-form"

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      <RetailerProductForm productId={id} />
    </div>
  )
}
