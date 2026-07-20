import { Suspense } from "react"
import { BecomeRetailerClient } from "./client"

export default function BecomeRetailerPage() {
  return (
    <Suspense>
      <BecomeRetailerClient />
    </Suspense>
  )
}
