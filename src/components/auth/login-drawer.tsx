"use client"

import { useState, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { Loader2, Mail, Lock, UserIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer"

type Mode = "login" | "signup"

interface LoginDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultMode?: Mode
}

export function LoginDrawer({
  open,
  onOpenChange,
  defaultMode = "login",
}: LoginDrawerProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl") || "/"

  const [mode, setMode] = useState<Mode>(defaultMode)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState("")

  function switchMode(m: Mode) {
    setMode(m)
    setError("")
  }

  async function handleLogin(formData: FormData) {
    setError("")
    startTransition(async () => {
      const result = await signIn("credentials", {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
        redirect: false,
      })

      if (result?.error) {
        setError("Invalid email or password")
        return
      }

      onOpenChange(false)

      const sessionRes = await fetch("/api/auth/session")
      const session = await sessionRes.json()
      const redirectTo = session?.user?.role === "admin" ? "/admin" : callbackUrl

      router.push(redirectTo)
      router.refresh()
    })
  }

  async function handleSignup(formData: FormData) {
    setError("")
    startTransition(async () => {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Something went wrong")
        return
      }

      const loginRes = await signIn("credentials", {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
        redirect: false,
      })

      if (loginRes?.error) {
        setMode("login")
        setError("Account created. Please sign in.")
        return
      }

      onOpenChange(false)

      const sessionRes = await fetch("/api/auth/session")
      const session = await sessionRes.json()
      const redirectTo = session?.user?.role === "admin" ? "/admin" : callbackUrl

      router.push(redirectTo)
      router.refresh()
    })
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="pb-8">
        <DrawerHeader className="pb-2">
          <DrawerTitle className="text-xl">
            {mode === "login" ? "Welcome back" : "Create account"}
          </DrawerTitle>
          <DrawerDescription>
            {mode === "login"
              ? "Sign in to your account to continue"
              : "Sign up for a new account"}
          </DrawerDescription>
        </DrawerHeader>

        {error && (
          <div className="mx-4 mb-3">
            <ErrorBanner message={error} />
          </div>
        )}

        <div className="px-4">
          {mode === "login" ? (
            <form action={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="pl-10"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isPending}
              >
                {isPending && (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                )}
                Sign In
              </Button>
            </form>
          ) : (
            <form action={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-name">Full name</Label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="signup-name"
                    name="name"
                    placeholder="John Doe"
                    required
                    autoComplete="name"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    placeholder="At least 6 characters"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="pl-10"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isPending}
              >
                {isPending && (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                )}
                Create Account
              </Button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={cn(
                    "font-medium text-primary underline-offset-4 hover:underline min-h-[44px] inline-flex items-center",
                  )}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={cn(
                    "font-medium text-primary underline-offset-4 hover:underline min-h-[44px] inline-flex items-center",
                  )}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
