import { type DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: "customer" | "admin" | "retailer"
    } & DefaultSession["user"]
  }

  interface User {
    role: "customer" | "admin" | "retailer"
  }
}
