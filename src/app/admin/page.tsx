import { redirect } from "next/navigation"
import Link from "next/link"
import { appConfigured } from "@/lib/db"
import { requireAdminPage } from "@/lib/admin-page"
import { AdminHeading } from "@/app/admin/admin-nav"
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
  const views = [
    { href: "/admin/accounts", title: "Account management", detail: "Add family players, connect sign-in accounts, and manage admin access." },
    { href: "/admin/games", title: "Game management", detail: "Add this week’s matchups, then set the winner of a finished game from one dropdown." },
    { href: "/admin/picks", title: "Pick manager", detail: "Make a pick for anyone with a single dropdown, including players without a device." },
  ]

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pt-12 pb-24 sm:pt-16">
      <AdminHeading title="Admin home" description="Choose the task you want to manage." />
      <dl className="mt-10 grid grid-cols-3 gap-4 border-y border-line py-6 sm:gap-8">
        <Stat label="Open games" value={openGames.length} />
        <Stat label="Needs a result" value={awaitingResult} />
        <Stat label="Picks still missing" value={missingPicks} />
      </dl>
      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {views.map((view) => (
          <Link key={view.href} href={view.href} className="rounded-xl bg-white p-5 shadow-hairline transition-colors hover:bg-canvas">
            <h2 className="text-base font-medium">{view.title}</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">{view.detail}</p>
            <span className="mt-5 inline-block text-sm font-medium text-accent">Open →</span>
          </Link>
        ))}
      </div>
    </main>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div><dt className="text-sm text-secondary">{label}</dt><dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd></div>
}
