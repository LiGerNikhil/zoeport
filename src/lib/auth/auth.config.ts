import "@/types/auth"

export const authConfig = {
  callbacks: {
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }
      return token
    },
    async session({ session, token }: { session: any; token: any }) {
      session.user.id = token.id
      session.user.role = token.role
      return session
    },
  },
  session: { strategy: "jwt" as const },
  pages: { signIn: "/login" },
  trustHost: true,
}
