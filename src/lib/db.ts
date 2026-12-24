import { Pool } from "pg"

const globalForDatabase = globalThis as typeof globalThis & { nosePickersPool?: Pool }

export const databaseConfigured = Boolean(process.env.POSTGRES_URL)

/**
 * Supabase's connection strings use `sslmode=require`, meaning "encrypt the
 * connection". The pg driver instead treats `require` as full certificate
 * verification, which Supabase's pooler chain fails with
 * SELF_SIGNED_CERT_IN_CHAIN. `uselibpqcompat=true` restores the standard
 * meaning. A URL with no sslmode is upgraded to an encrypted connection too.
 */
function connectionString() {
  const value = process.env.POSTGRES_URL
  if (!value) return value
  try {
    const url = new URL(value)
    const mode = url.searchParams.get("sslmode")
    if (!mode) url.searchParams.set("sslmode", "require")
    if (!mode || mode === "require" || mode === "prefer") url.searchParams.set("uselibpqcompat", "true")
    return url.toString()
  } catch {
    return value
  }
}

export const pool =
  globalForDatabase.nosePickersPool ??
  new Pool({
    connectionString: connectionString(),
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
