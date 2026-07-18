import { Suspense } from "react"
import { RegisterPageClient } from "./client"

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterPageClient />
    </Suspense>
  )
}
