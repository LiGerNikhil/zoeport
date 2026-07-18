import { redirect } from "next/navigation"
import { auth } from "@/lib/auth/auth"
import { ProfilePage } from "@/components/profile/profile-page"

export default async function AccountPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/account")
  }

  return <ProfilePage />
}
