import "server-only"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { enrollFamilyMember } from "@/lib/enroll"

export type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>
export type FamilyMember = { id: string; display_name: string; email: string | null; user_id: string | null; role: "admin" | "member" }
export type TeamOption = { id: string; sport: string; display_name: string; city: string; name: string; abbreviation: string; logo_url: string | null }
export type Game = {
  id: string
  sport: string
  season_label: string
  week_label: string
  home_team_id: string
  away_team_id: string
  home_team: string
  home_team_logo_url: string | null
  away_team: string
  away_team_logo_url: string | null
  starts_at: string
  result_team_id: string | null
  result_team: string | null
  result_team_logo_url: string | null
  home_score: number | null
  away_score: number | null
}
export type Pick = { game_id: string; member_id: string; picked_team_id: string; picked_team: string; picked_team_logo_url: string | null }

export async function getSession(): Promise<Session | null> {
  return auth.api.getSession({ headers: await headers() })
}

export async function getCurrentMember(): Promise<{ session: Session | null; member: FamilyMember | null }> {
  const session = await getSession()
  if (!session) return { session: null, member: null }
  const find = async () =>
    (await pool.query<FamilyMember>(`SELECT id, display_name, email, user_id, role FROM family_members WHERE user_id = $1 LIMIT 1`, [session.user.id])).rows[0] ?? null

  let member = await find()
  if (!member) {
    // An account from before sign-up enrolled people automatically: enroll it now.
    try {
      await enrollFamilyMember(session.user)
      member = await find()
    } catch (error) {
      console.error("Could not enroll family member", error)
    }
  }
  return { session, member }
}

export async function getTeams() {
  const result = await pool.query<TeamOption>(
    `SELECT id, sport, display_name, city, name, abbreviation, logo_url FROM teams WHERE is_active = true ORDER BY sport, display_name`,
  )
  return result.rows
}

export async function getGames() {
  const result = await pool.query<Game>(
    `SELECT g.id, g.sport, g.season_label, g.week_label,
            g.home_team_id, g.away_team_id, home.display_name AS home_team, home.logo_url AS home_team_logo_url,
            away.display_name AS away_team, away.logo_url AS away_team_logo_url,
            g.starts_at, g.result_team_id, result.display_name AS result_team, result.logo_url AS result_team_logo_url,
            g.home_score, g.away_score
     FROM games g
     JOIN teams home ON home.id = g.home_team_id
     JOIN teams away ON away.id = g.away_team_id
     LEFT JOIN teams result ON result.id = g.result_team_id
     ORDER BY g.season_label DESC, g.starts_at ASC`,
  )
  return result.rows
}

export async function getFamilyMembers() {
  const result = await pool.query<FamilyMember>(`SELECT id, display_name, email, user_id, role FROM family_members ORDER BY display_name ASC`)
  return result.rows
}

export async function getPicks() {
  const result = await pool.query<Pick>(
    `SELECT p.game_id, p.member_id, p.picked_team_id, t.display_name AS picked_team, t.logo_url AS picked_team_logo_url
     FROM picks p JOIN teams t ON t.id = p.picked_team_id`,
  )
  return result.rows
}

export async function isAdmin(session: Session) {
  const result = await pool.query<{ role: string }>(`SELECT role FROM family_members WHERE user_id = $1 LIMIT 1`, [session.user.id])
  return result.rows[0]?.role === "admin"
}
