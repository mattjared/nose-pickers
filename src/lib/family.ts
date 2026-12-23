import "server-only"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"

export type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>
export type FamilyMember = {
  id: string
  display_name: string
  email: string | null
  user_id: string | null
  role: "admin" | "member"
}
export type Game = {
  id: string
  sport: string
  week_label: string
  home_team: string
  away_team: string
  starts_at: string
  home_score: number | null
  away_score: number | null
}
export type Pick = { game_id: string; member_id: string; picked_team: string }

export async function getSession(): Promise<Session | null> {
  return auth.api.getSession({ headers: await headers() })
}

export async function getCurrentMember(): Promise<{ session: Session | null; member: FamilyMember | null }> {
  const session = await getSession()
  if (!session) return { session: null, member: null }

  const result = await pool.query<FamilyMember>(
    `SELECT id, display_name, email, user_id, role
     FROM family_members WHERE user_id = $1 LIMIT 1`,
    [session.user.id],
  )
  return { session, member: result.rows[0] ?? null }
}

export async function getGames() {
  const result = await pool.query<Game>(
    `SELECT id, sport, week_label, home_team, away_team, starts_at, home_score, away_score
     FROM games ORDER BY starts_at ASC`,
  )
  return result.rows
}

export async function getFamilyMembers() {
  const result = await pool.query<FamilyMember>(
    `SELECT id, display_name, email, user_id, role FROM family_members ORDER BY display_name ASC`,
  )
  return result.rows
}

export async function getPicks() {
  const result = await pool.query<Pick>(`SELECT game_id, member_id, picked_team FROM picks`)
  return result.rows
}

export async function isAdmin(session: Session) {
  const result = await pool.query<{ role: string }>(
    `SELECT role FROM family_members WHERE user_id = $1 LIMIT 1`,
    [session.user.id],
  )
  return result.rows[0]?.role === "admin"
}
