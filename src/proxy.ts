import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth/auth.config"
import { NextResponse } from "next/server"

const { auth } = NextAuth({ ...authConfig, providers: [] })

export default auth((req) => {
  const { pathname } = req.nextUrl
  const isLoggedIn = !!req.auth
  const role = req.auth?.user?.role

  const loginUrl = new URL("/login", req.nextUrl.origin)
  loginUrl.searchParams.set("callbackUrl", pathname)

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) return NextResponse.redirect(loginUrl)
    if (role !== "admin") return NextResponse.redirect(new URL("/", req.nextUrl.origin))
  }

  if (pathname.startsWith("/retailer")) {
    if (!isLoggedIn) return NextResponse.redirect(loginUrl)
    if (role !== "retailer") return NextResponse.redirect(new URL("/", req.nextUrl.origin))
  }

  if ((pathname === "/login" || pathname === "/register") && isLoggedIn) {
    const dest = role === "admin" ? "/admin" : role === "retailer" ? "/retailer" : "/"
    return NextResponse.redirect(new URL(dest, req.nextUrl.origin))
  }
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
