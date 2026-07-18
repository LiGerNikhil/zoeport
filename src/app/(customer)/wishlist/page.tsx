import { redirect } from "next/navigation"
import { auth } from "@/lib/auth/auth"
import { WishlistPageClient } from "./client"

export default async function WishlistPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login?callbackUrl=/wishlist")

  return <WishlistPageClient />
}
