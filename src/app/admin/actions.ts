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

export async function addGameAction(formData: FormData) {
  const session = await requireAdmin()
  const sport = text(formData, "sport", 30)
  const weekLabel = text(formData, "weekLabel", 50)
  const homeTeam = text(formData, "homeTeam", 80)
  const awayTeam = text(formData, "awayTeam", 80)
  const startsAt = text(formData, "startsAt", 40)
  if (!sport || !weekLabel || !homeTeam || !awayTeam || !startsAt || homeTeam === awayTeam) return
  const date = new Date(startsAt)
  if (Number.isNaN(date.getTime())) return

  await pool.query(
    `INSERT INTO games (sport, week_label, home_team, away_team, starts_at, created_by)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [sport, weekLabel, homeTeam, awayTeam, date.toISOString(), session.user.id],
  )
  refreshAdmin()
}

export async function saveScoreAction(formData: FormData) {
  await requireAdmin()
  const gameId = text(formData, "gameId", 80)
  const homeScore = numberOrNull(formData.get("homeScore"))
  const awayScore = numberOrNull(formData.get("awayScore"))
  if (!gameId || homeScore === null || awayScore === null) return

  await pool.query(
    `UPDATE games SET home_score = $2, away_score = $3 WHERE id = $1`,
    [gameId, homeScore, awayScore],
  )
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
}
