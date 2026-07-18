import { BannersList } from "@/components/admin/banners-list"

export default function AdminBannersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Banners</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage home page banners and carousel slides
        </p>
      </div>
      <BannersList />
    </div>
  )
}
