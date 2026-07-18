import { redirect } from "next/navigation"
import { auth } from "@/lib/auth/auth"
import { connectToDatabase } from "@/lib/db/connect"
import { User } from "@/lib/db/models/user"
import { CheckoutFlow } from "@/components/checkout/checkout-flow"

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc))
}

export default async function CheckoutPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login?callbackUrl=/checkout")

  await connectToDatabase()

  const user = await User.findById(session.user.id).select("addresses").lean()
  const addresses = user ? serialize((user as any).addresses ?? []) : []

  return <CheckoutFlow initialAddresses={addresses} />
}
