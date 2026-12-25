import type { Game, Pick } from "@/lib/family"

/** Shared by the picks page and the scoreboard: sports, weeks, and scoring. */

export type Week = { key: string; label: string; games: Game[] }
export type Tally = { id: string; name: string; right: number; wrong: number; missed: number }

const SPORT_ORDER = ["NFL", "NCAAF", "NBA", "NCAAB", "MLB", "NHL", "WNBA", "Premier League", "Other"]

function sportRank(sport: string) {
  const index = SPORT_ORDER.indexOf(sport)
  return index === -1 ? SPORT_ORDER.length : index
}

/** The sports that have games, in a familiar fixed order. */
export function sportsOf(games: Game[]) {
  return [...new Set(games.map((game) => game.sport))].sort((a, b) => sportRank(a) - sportRank(b) || a.localeCompare(b))
}

export function byStart(games: Game[]) {
  return [...games].sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
}

/** Groups games (already in start order) by season and week label, oldest first. */
export function buildWeeks(games: Game[]): Week[] {
  const manySeasons = new Set(games.map((game) => game.season_label)).size > 1
  const weeks = new Map<string, Week>()
  for (const game of games) {
    const key = `${game.season_label}~${game.week_label}`
    const week = weeks.get(key) ?? { key, label: manySeasons ? `${game.week_label} · ${game.season_label}` : game.week_label, games: [] }
    week.games.push(game)
    weeks.set(key, week)
  }
  return [...weeks.values()]
}

/**
 * Each player's record over the given games. Only games with a winner count:
 * a correct pick is right (one point), an incorrect pick is wrong, and no pick
 * is missed. Sorted best first.
 */
export function tally(members: { id: string; display_name: string }[], picks: Pick[], games: Game[]): Tally[] {
  const winners = new Map(games.filter((game) => game.result_team_id).map((game) => [game.id, game.result_team_id]))
  const tallies = new Map(members.map((member) => [member.id, { id: member.id, name: member.display_name, right: 0, wrong: 0, missed: winners.size }]))
  for (const pick of picks) {
    const entry = tallies.get(pick.member_id)
    const winner = winners.get(pick.game_id)
    if (!entry || !winner) continue
    entry.missed -= 1
    if (winner === pick.picked_team_id) entry.right += 1
    else entry.wrong += 1
  }
  return [...tallies.values()].sort((a, b) => b.right - a.right || a.wrong - b.wrong || a.name.localeCompare(b.name))
}

/** Position in the standings, shared by players tied on points. */
export function rankOf(tallies: Tally[], entry: Tally) {
  return tallies.findIndex((other) => other.right === entry.right) + 1
}

export function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}
