import "server-only"
import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { databaseConfigured, pool } from "@/lib/db"

const localSecret = "nose-pickers-local-secret-change-before-deploy-2026"

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  secret: process.env.BETTER_AUTH_SECRET ?? localSecret,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
  },
  hooks: {
    before: createAuthMiddleware(async (context) => {
      if (!context.path.endsWith("/sign-up/email")) return
      const email =
        typeof context.body?.email === "string" ? context.body.email.trim().toLowerCase() : ""
      const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
      const expectedCode =
        adminEmail && email === adminEmail
          ? process.env.ADMIN_BOOTSTRAP_CODE
          : process.env.FAMILY_INVITE_CODE
      const providedCode = context.headers?.get("x-family-invite-code")
      if (!expectedCode || providedCode !== expectedCode) {
        throw new APIError("FORBIDDEN", {
          message:
            adminEmail && email === adminEmail
              ? "The admin account needs its private setup code."
              : "Ask the family admin for the invite code.",
        })
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          if (!databaseConfigured) return
          const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
          if (adminEmail && user.email.toLowerCase() === adminEmail) {
            await pool.query(
              `INSERT INTO family_members (user_id, display_name, email, role)
               VALUES ($1, $2, $3, 'admin')
               ON CONFLICT (email) DO UPDATE
                 SET user_id = EXCLUDED.user_id, display_name = EXCLUDED.display_name, role = 'admin'
                 WHERE family_members.user_id IS NULL OR family_members.user_id = EXCLUDED.user_id`,
              [user.id, user.name, user.email.toLowerCase()],
            )
          }
        },
      },
    },
  },
  plugins: [nextCookies()],
})

export const authConfigured = databaseConfigured && Boolean(process.env.BETTER_AUTH_SECRET)
