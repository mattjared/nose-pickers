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

/** Form-driven pick from the member dashboard, where a team button submits the form. */
export async function savePickAction(formData: FormData) {
  await savePick(String(formData.get("gameId") ?? ""), String(formData.get("memberId") ?? ""), String(formData.get("pickedTeamId") ?? ""))
}

/**
 * Admin entry point (Admin → Enter picks): the game and member are bound per row,
 * so changing the single select is the whole interaction. An empty team value
 * clears the pick. An admin may use it after a game has started, to fix a pick
 * that was entered wrong or never entered; for anyone else the lock still holds.
 */
export async function setPickAction(gameId: string, memberId: string, formData: FormData) {
  await savePick(gameId, memberId, String(formData.get("pickedTeamId") ?? ""), { adminOverride: true })
}

async function savePick(gameId: string, requestedMemberId: string, pickedTeamId: string, { adminOverride = false } = {}) {
  const { session, member } = await getCurrentMember()
  if (!session || !member) redirect("/login")

  const admin = await isAdmin(session)
  const targetMemberId = admin ? requestedMemberId : member.id
  if (!targetMemberId || !gameId) return

  const [members, games] = await Promise.all([getFamilyMembers(), getGames()])
  const targetExists = members.some((familyMember) => familyMember.id === targetMemberId)
  const game = games.find((item) => item.id === gameId)
  if (!targetExists || !game) return
  if (pickedTeamId && pickedTeamId !== game.home_team_id && pickedTeamId !== game.away_team_id) return
  // Picks lock at kickoff. Only an admin, and only from the admin screen, can get past that.
  if (Date.parse(game.starts_at) <= Date.now() && !(admin && adminOverride)) return

  if (pickedTeamId) {
    await pool.query(
      `INSERT INTO picks (game_id, member_id, picked_team_id, updated_by)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (game_id, member_id) DO UPDATE
         SET picked_team_id = EXCLUDED.picked_team_id, updated_by = EXCLUDED.updated_by, updated_at = now()`,
      [gameId, targetMemberId, pickedTeamId, session.user.id],
    )
  } else {
    await pool.query(`DELETE FROM picks WHERE game_id = $1 AND member_id = $2`, [gameId, targetMemberId])
  }

  revalidatePath("/")
  revalidatePath("/admin")
  revalidatePath("/admin/picks")
  revalidatePath("/scoreboard")
}
