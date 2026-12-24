"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getCurrentMember, isAdmin } from "@/lib/family"
import { pool } from "@/lib/db"

async function requireAdmin() {
  const { session } = await getCurrentMember()
  if (!session) redirect("/login")
  if (!(await isAdmin(session))) redirect("/")
  return session
}

const ALLOWED_SPORTS = ["NFL", "NBA", "MLB", "NHL", "WNBA", "Premier League", "NCAAF", "NCAAB", "Other"]

export async function addGameAction(formData: FormData) {
  const session = await requireAdmin()
  const sport = text(formData, "sport", 30)
  const seasonLabel = text(formData, "seasonLabel", 80)
  const weekLabel = text(formData, "weekLabel", 50)
  const homeTeamId = text(formData, "homeTeamId", 80)
  const awayTeamId = text(formData, "awayTeamId", 80)
  const startsAt = text(formData, "startsAt", 40)
  if (!ALLOWED_SPORTS.includes(sport) || !seasonLabel || !weekLabel || !homeTeamId || !awayTeamId || !startsAt || homeTeamId === awayTeamId) return
  const date = new Date(startsAt)
  if (Number.isNaN(date.getTime())) return

  const teams = await pool.query<{ id: string }>(
    `SELECT id FROM teams WHERE is_active = true AND sport = $1 AND id = ANY($2::uuid[])`,
    [sport, [homeTeamId, awayTeamId]],
  )
  if (teams.rows.length !== 2) return
  await pool.query(
    `INSERT INTO games (sport, season_label, week_label, home_team_id, away_team_id, starts_at, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [sport, seasonLabel, weekLabel, homeTeamId, awayTeamId, date.toISOString(), session.user.id],
  )
  refreshAdmin()
}

export async function addTeamAction(formData: FormData) {
  await requireAdmin()
  const sport = text(formData, "sport", 30)
  const displayName = text(formData, "displayName", 100)
  const city = text(formData, "city", 80)
  const name = text(formData, "name", 80)
  const abbreviation = text(formData, "abbreviation", 12).toLowerCase()
  const logoUrl = text(formData, "logoUrl", 500) || null
  if (!ALLOWED_SPORTS.includes(sport) || !displayName) return
  if (logoUrl) {
    try {
      const url = new URL(logoUrl)
      if (url.protocol !== "https:") return
    } catch { return }
  }
  await pool.query(
    `INSERT INTO teams (sport, display_name, city, name, abbreviation, logo_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (sport, display_name) DO UPDATE SET
       city = EXCLUDED.city, name = EXCLUDED.name, abbreviation = EXCLUDED.abbreviation,
       logo_url = EXCLUDED.logo_url, is_active = true`,
    [sport, displayName, city, name || displayName, abbreviation, logoUrl],
  )
  refreshAdmin()
}

/**
 * Records who won. The game is bound per row, so changing the single winner
 * select is the whole interaction. Scores are not touched here.
 */
export async function setGameWinnerAction(gameId: string, formData: FormData) {
  await requireAdmin()
  const resultTeamId = text(formData, "resultTeamId", 80) || null
  if (!gameId) return
  const game = await pool.query<{ home_team_id: string; away_team_id: string }>(
    `SELECT home_team_id, away_team_id FROM games WHERE id = $1`, [gameId],
  )
  const row = game.rows[0]
  if (!row || (resultTeamId && resultTeamId !== row.home_team_id && resultTeamId !== row.away_team_id)) return
  await pool.query(`UPDATE games SET result_team_id = $2 WHERE id = $1`, [gameId, resultTeamId])
  refreshAdmin()
}

/** Optional final score, kept separate so entering a winner stays a one-step action. */
export async function saveGameScoreAction(formData: FormData) {
  await requireAdmin()
  const gameId = text(formData, "gameId", 80)
  const homeScore = numberOrNull(formData.get("homeScore"))
  const awayScore = numberOrNull(formData.get("awayScore"))
  if (!gameId || (homeScore === null) !== (awayScore === null)) return
  await pool.query(`UPDATE games SET home_score = $2, away_score = $3 WHERE id = $1`, [gameId, homeScore, awayScore])
  refreshAdmin()
}

export async function addFamilyMemberAction(formData: FormData) {
  await requireAdmin()
  const name = text(formData, "name", 80)
  const email = text(formData, "email", 254).toLowerCase() || null
  if (!name) return

  await pool.query(
    `INSERT INTO family_members (display_name, email, user_id)
     VALUES (
       $1,
       $2,
       (SELECT id FROM "user" WHERE lower(email) = lower($2) LIMIT 1)
     )
     ON CONFLICT (email) DO UPDATE
       SET display_name = EXCLUDED.display_name,
           user_id = COALESCE(family_members.user_id, EXCLUDED.user_id)`,
    [name, email],
  )
  refreshAdmin()
}

export async function updateFamilyMemberAction(formData: FormData) {
  await requireAdmin()
  const memberId = text(formData, "memberId", 80)
  const name = text(formData, "name", 80)
  const role = text(formData, "role", 20)
  if (!memberId || !name || (role !== "admin" && role !== "member")) return

  await pool.query(
    `UPDATE family_members SET display_name = $2, role = $3
     WHERE id = $1
       AND (role = $3 OR $3 = 'admin' OR EXISTS (
         SELECT 1 FROM family_members other_admin
         WHERE other_admin.role = 'admin' AND other_admin.id <> family_members.id
       ))`,
    [memberId, name, role],
  )
  refreshAdmin()
}

export async function linkAccountAction(formData: FormData) {
  await requireAdmin()
  const memberId = text(formData, "memberId", 80)
  const userId = text(formData, "userId", 160)
  if (!memberId || !userId) return
  await pool.query(
    `UPDATE family_members SET user_id = $2
     WHERE id = $1
       AND (user_id IS NULL OR user_id = $2)
       AND NOT EXISTS (
         SELECT 1 FROM family_members other_member
         WHERE other_member.user_id = $2 AND other_member.id <> $1
       )`,
    [memberId, userId],
  )
  refreshAdmin()
}

function text(formData: FormData, key: string, maxLength: number) {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim().slice(0, maxLength) : ""
}

function numberOrNull(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim() === "") return null
  const score = Number(value)
  return Number.isInteger(score) && score >= 0 && score <= 999 ? score : null
}

function refreshAdmin() {
  revalidatePath("/")
  revalidatePath("/admin")
  revalidatePath("/admin/accounts")
  revalidatePath("/admin/games")
  revalidatePath("/admin/picks")
}
