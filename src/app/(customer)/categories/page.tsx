import Link from "next/link"
import { ImageIcon } from "lucide-react"
import { connectToDatabase } from "@/lib/db/connect"
import { Category } from "@/lib/db/models/category"
import { Container } from "@/components/layout/container"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export default async function CategoriesPage() {
  await connectToDatabase()

  const rawCategories = await Category.find({ isActive: true })
    .sort({ priorityOrder: 1, name: 1 })
    .lean()

  const categories = rawCategories.map(serialize) as any[]

  return (
    <Container className="py-4 space-y-4">
      <div>
        <h1 className="text-xl font-bold">Categories</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Browse all product categories
        </p>
      </div>

      {categories.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No categories available yet
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const subs = cat.subCategories ?? []
            return (
              <Link
                key={cat._id}
                href={`/categories/${cat.slug}`}
                className="flex flex-col rounded-2xl border border-border bg-surface overflow-hidden shadow-sm active:scale-[0.97] transition-transform"
              >
                <div className="aspect-[4/3] w-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center overflow-hidden">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} className="size-full object-cover" />
                  ) : (
                    <ImageIcon className="size-8 text-primary/30" />
                  )}
                </div>
                <div className="p-3 space-y-1">
                  <p className="text-sm font-semibold leading-tight">{cat.name}</p>
                  {cat.description && (
                    <p className="text-[11px] text-muted-foreground line-clamp-1">
                      {cat.description}
                    </p>
                  )}
                  {subs.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {subs.slice(0, 2).map((sub: any) => (
                        <span
                          key={sub._id ?? sub.slug}
                          className="rounded-md bg-surface-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground"
                        >
                          {sub.name}
                        </span>
                      ))}
                      {subs.length > 2 && (
                        <span className="text-[10px] text-muted-foreground">
                          +{subs.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </Container>
  )
}
