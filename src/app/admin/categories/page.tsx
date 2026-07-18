import { CategoriesList } from "@/components/admin/categories-list"

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Categories</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage categories, sub-categories, and home page sort order
        </p>
      </div>
      <CategoriesList />
    </div>
  )
}
