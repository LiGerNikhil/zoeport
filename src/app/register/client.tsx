"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { Loader2, Mail, Lock, UserIcon } from "lucide-react"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function RegisterPageClient() {
  const router = useRouter()

  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState("")

  async function handleSubmit(formData: FormData) {
    setError("")
    startTransition(async () => {
      const password = formData.get("password") as string
      const confirm = formData.get("confirmPassword") as string

      if (password !== confirm) {
        setError("Passwords do not match")
        return
      }

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Something went wrong")
        return
      }

      const loginRes = await signIn("credentials", {
        email: formData.get("email") as string,
        password,
        redirect: false,
      })

      if (loginRes?.error) {
        router.push("/login")
        return
      }

      const sessionRes = await fetch("/api/auth/session")
      const session = await sessionRes.json()
      const redirectTo = session?.user?.role === "admin" ? "/admin" : "/"

      router.push(redirectTo)
      router.refresh()
    })
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <Link href="/">
            <img
              src="/images/logo.png"
              alt="Zoeport"
              className="h-10 w-auto"
            />
          </Link>
          <div className="text-center">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Create your account
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Get started with Zoeport
            </p>
          </div>
        </div>

        {error && <ErrorBanner message={error} />}

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <form action={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="name"
                name="name"
                placeholder="John Doe"
                required
                autoComplete="name"
                autoFocus
                className="pl-10 h-11"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="pl-10 h-11"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="At least 6 characters"
                required
                minLength={6}
                autoComplete="new-password"
                className="pl-10 h-11"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                required
                minLength={6}
                autoComplete="new-password"
                className="pl-10 h-11"
              />
            </div>
          </div>

          <Button type="submit" className="w-full h-12 text-base" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Create Account
          </Button>
          </form>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
