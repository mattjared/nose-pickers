import { redirect } from "next/navigation"
import { savePickAction } from "@/app/actions"
import { AdminHeading } from "@/app/admin/admin-nav"
import { TeamPickButton, TeamInline } from "@/components/team-mark"
import { requireAdminPage } from "@/lib/admin-page"
import { appConfigured } from "@/lib/db"
import { getFamilyMembers, getGames, getPicks } from "@/lib/family"

export default async function PickManagerPage() {
  if (!appConfigured()) redirect("/")
  await requireAdminPage()
  const [games, members, picks] = await Promise.all([getGames(), getFamilyMembers(), getPicks()])
  const openGames = games.filter((game) => Date.parse(game.starts_at) > Date.now())
  const pickByKey = new Map(picks.map((pick) => [`${pick.game_id}:${pick.member_id}`, pick.picked_team_id]))

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pt-12 pb-24 sm:pt-16">
      <AdminHeading active="/admin/picks" title="Pick manager" description="Choose a family player on each game, then tap a team to save or change their pick. Use this for anyone who doesn’t have a phone or computer." />
      {!members.length ? <p className="mt-10 rounded-lg bg-white p-5 text-sm text-secondary shadow-hairline">Add a player in Account management before entering picks.</p> : !openGames.length ? <p className="mt-10 rounded-lg bg-white p-5 text-sm text-secondary shadow-hairline">There are no games with open picks. Add upcoming games in Game management.</p> : (
        <div className="mt-8 divide-y divide-line border-y border-line">
          {openGames.map((game) => (
            <article key={game.id} className="py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div><p className="text-xs font-medium text-secondary">{game.season_label} · {game.sport} · {game.week_label}</p><h2 className="mt-1 text-base font-medium">{game.away_team} at {game.home_team}</h2></div>
                <time className="text-sm text-muted">{formatDate(game.starts_at)}</time>
              </div>
              <form action={savePickAction} className="mt-4">
                <input type="hidden" name="gameId" value={game.id} />
                <label className="mb-3 flex flex-wrap items-center gap-2 text-sm text-secondary">Make pick for
                  <select name="memberId" required defaultValue={members[0]?.id} className="field h-9 w-auto min-w-40">
                    {members.map((member) => <option key={member.id} value={member.id}>{member.display_name}</option>)}
                  </select>
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[game.away_team, game.home_team].map((team) => (
                    <TeamPickButton key={team} sport={game.sport} team={team} teamId={team === game.away_team ? game.away_team_id : game.home_team_id} logoUrl={team === game.away_team ? game.away_team_logo_url : game.home_team_logo_url} selected={false} locked={false} layout="row" side={team === game.away_team ? "Away" : "Home"} />
                  ))}
                </div>
              </form>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-secondary">
                {members.map((member) => {
                  const picked = picks.find((pick) => pick.game_id === game.id && pick.member_id === member.id)
                  return <li key={member.id}>{member.display_name}: {picked ? <TeamInline sport={game.sport} team={picked.picked_team} logoUrl={picked.picked_team_logo_url} /> : <span className="text-muted">No pick yet</span>}</li>
                })}
              </ul>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

function formatDate(value: string) { return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value)) }
