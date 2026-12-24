"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getCurrentMember, getFamilyMembers, getGames, isAdmin } from "@/lib/family"
import { pool } from "@/lib/db"

export async function signOutAction() {
  const { auth } = await import("@/lib/auth")
  const { headers } = await import("next/headers")
  await auth.api.signOut({ headers: await headers() })
  redirect("/login")
}

export async function savePickAction(formData: FormData) {
  const { session, member } = await getCurrentMember()
  if (!session || !member) redirect("/login")

  const gameId = String(formData.get("gameId") ?? "")
  const requestedMemberId = String(formData.get("memberId") ?? "")
  const pickedTeamId = String(formData.get("pickedTeamId") ?? "")
  const admin = await isAdmin(session)
  const targetMemberId = admin ? requestedMemberId : member.id
  if (!targetMemberId) return

  const [members, games] = await Promise.all([getFamilyMembers(), getGames()])
  const targetExists = members.some((familyMember) => familyMember.id === targetMemberId)
  const game = games.find((item) => item.id === gameId)
  if (!targetExists || !game || (pickedTeamId !== game.home_team_id && pickedTeamId !== game.away_team_id)) return
  if (Date.parse(game.starts_at) <= Date.now()) return

  await pool.query(
    `INSERT INTO picks (game_id, member_id, picked_team_id, updated_by)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (game_id, member_id) DO UPDATE
       SET picked_team_id = EXCLUDED.picked_team_id, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [gameId, targetMemberId, pickedTeamId, session.user.id],
  )
  revalidatePath("/")
}
