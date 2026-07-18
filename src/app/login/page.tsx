import { Suspense } from "react"
import { LoginPageClient } from "./client"

export default function LoginPage() {
  return (
    <Suspense>
      <LoginPageClient />
    </Suspense>
  )
}
