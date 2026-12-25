import Link from "next/link"
import { redirect } from "next/navigation"
import { AdminHeading } from "@/app/admin/admin-nav"
import { requireAdminPage } from "@/lib/admin-page"
import { appConfigured } from "@/lib/db"
import { getFamilyMembers, getGames, getPicks } from "@/lib/family"

export default async function AdminPage() {
  if (!appConfigured()) redirect("/")
  await requireAdminPage()
  const [games, members, picks] = await Promise.all([getGames(), getFamilyMembers(), getPicks()])
  const now = Date.now()
  const openGames = games.filter((game) => Date.parse(game.starts_at) > now)
  const awaitingResult = games.filter((game) => Date.parse(game.starts_at) <= now && !game.result_team_id).length
  const pickedKeys = new Set(picks.map((pick) => `${pick.game_id}:${pick.member_id}`))
  const missingPicks = openGames.reduce((total, game) => total + members.filter((member) => !pickedKeys.has(`${game.id}:${member.id}`)).length, 0)

  // Each row is one job, with the number that says whether it needs doing.
  const tasks = [
    {
      href: "/admin/games",
      value: awaitingResult,
      label: awaitingResult === 1 ? "game needs a winner" : "games need a winner",
      detail: awaitingResult ? "Choose the winner so the scoreboard updates." : "Every finished game has a result.",
      urgent: awaitingResult > 0,
    },
    {
      href: "/admin/picks",
      value: missingPicks,
      label: missingPicks === 1 ? "pick still missing" : "picks still missing",
      detail: openGames.length ? `Across ${openGames.length} open ${openGames.length === 1 ? "game" : "games"}. Enter picks for anyone who hasn’t.` : "No games are open for picks right now.",
      urgent: false,
    },
    {
      href: "/admin/games",
      value: openGames.length,
      label: openGames.length === 1 ? "game open for picks" : "games open for picks",
      detail: "Add next week’s matchups here.",
      urgent: false,
    },
    {
      href: "/admin/accounts",
      value: members.length,
      label: members.length === 1 ? "player" : "players",
      detail: "Invite someone or add a player who won’t sign in.",
      urgent: false,
    },
  ]

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
      <AdminHeading title="Overview" description="What needs your attention this week." />
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {tasks.map((task) => (
          <li key={task.label}>
            <Link href={task.href} className="flex h-full items-center gap-5 rounded-xl bg-white p-5 shadow-control transition-colors hover:bg-canvas focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]">
              <span className={`w-14 shrink-0 text-right text-4xl leading-none font-semibold tracking-[-0.04em] tabular-nums ${task.urgent ? "text-danger" : "text-ink"}`}>{task.value}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium">{task.label}</span>
                <span className="mt-1 block text-sm leading-5 text-secondary">{task.detail}</span>
              </span>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
