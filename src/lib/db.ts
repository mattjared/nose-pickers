import "server-only"
import { Pool } from "pg"

const globalForDatabase = globalThis as typeof globalThis & { nosePickersPool?: Pool }

export const databaseConfigured = Boolean(process.env.POSTGRES_URL)

export const pool =
  globalForDatabase.nosePickersPool ??
  new Pool({
    connectionString: process.env.POSTGRES_URL,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
  })

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.nosePickersPool = pool
}

export function appConfigured() {
  return databaseConfigured && Boolean(process.env.BETTER_AUTH_SECRET)
}
