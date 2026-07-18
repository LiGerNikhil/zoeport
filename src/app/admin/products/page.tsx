import { ProductsList } from "@/components/admin/products-list"

export default function AdminProductsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Products</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your product catalog
        </p>
      </div>
      <ProductsList />
    </div>
  )
}
