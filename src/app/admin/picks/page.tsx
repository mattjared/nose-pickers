import { redirect } from "next/navigation"
import { setPickAction } from "@/app/actions"
import { AdminHeading } from "@/app/admin/admin-nav"
import { SaveStatus, TeamPickSelect } from "@/components/auto-select"
import { TeamLogo } from "@/components/team-mark"
import { requireAdminPage } from "@/lib/admin-page"
import { formatDateTime } from "@/lib/dates"
import { appConfigured } from "@/lib/db"
import { getFamilyMembers, getGames, getPicks, type FamilyMember, type Game, type Pick } from "@/lib/family"
import { findTeam } from "@/lib/teams"

export default async function PickManagerPage() {
  if (!appConfigured()) redirect("/")
  await requireAdminPage()
  const [games, members, picks] = await Promise.all([getGames(), getFamilyMembers(), getPicks()])
  const openGames = games.filter((game) => Date.parse(game.starts_at) > Date.now())
  const pickByKey = new Map(picks.map((pick) => [`${pick.game_id}:${pick.member_id}`, pick.picked_team_id]))
  const weeks = groupByWeek(openGames)
  const missing = openGames.length * members.length - openGames.reduce((total, game) => total + members.filter((member) => pickByKey.has(`${game.id}:${member.id}`)).length, 0)

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pt-12 pb-24 sm:pt-16">
      <AdminHeading
        active="/admin/picks"
        title="Pick manager"
        description="Every player has one dropdown per game. Choose a team and it saves right away — no second step. Picks lock when a game starts."
      />

      {!members.length ? (
        <p className="mt-10 rounded-lg bg-white p-5 text-sm text-secondary shadow-hairline">Add a player in Account management before entering picks.</p>
      ) : !openGames.length ? (
        <p className="mt-10 rounded-lg bg-white p-5 text-sm text-secondary shadow-hairline">There are no games with open picks. Add upcoming games in Game management.</p>
      ) : (
        <>
          <p className="mt-8 text-sm text-secondary">
            {openGames.length} {openGames.length === 1 ? "open game" : "open games"} · {members.length} {members.length === 1 ? "player" : "players"} ·{" "}
            {missing ? <span className="font-medium text-ink">{missing} still to pick</span> : <span className="font-medium text-positive">every pick is in</span>}
          </p>

          <div className="mt-8 space-y-12">
            {weeks.map((week) => (
              <section key={week.key} aria-labelledby={`week-${week.key}`}>
                <h2 id={`week-${week.key}`} className="text-sm font-medium tracking-[-0.02em]">
                  {week.label}
                </h2>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {week.games.map((game) => (
                    <GameCard key={game.id} game={game} members={members} pickByKey={pickByKey} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  )
}

function GameCard({ game, members, pickByKey }: { game: Game; members: FamilyMember[]; pickByKey: Map<string, string> }) {
  const options = [
    { value: "", label: "No pick" },
    { value: game.away_team_id, label: `${teamLabel(game.sport, game.away_team)} (away)`, team: game.away_team, logoUrl: game.away_team_logo_url },
    { value: game.home_team_id, label: `${teamLabel(game.sport, game.home_team)} (home)`, team: game.home_team, logoUrl: game.home_team_logo_url },
  ]
  const picked = members.filter((member) => pickByKey.has(`${game.id}:${member.id}`)).length

  return (
    <article className="rounded-xl bg-white p-5 shadow-control">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="flex min-w-0 items-center gap-2 text-base font-medium">
          <TeamLogo sport={game.sport} team={game.away_team} logoUrl={game.away_team_logo_url} size={24} />
          <span className="truncate">{teamLabel(game.sport, game.away_team)}</span>
          <span className="shrink-0 text-xs font-normal text-muted">at</span>
          <TeamLogo sport={game.sport} team={game.home_team} logoUrl={game.home_team_logo_url} size={24} />
          <span className="truncate">{teamLabel(game.sport, game.home_team)}</span>
        </h3>
        <p className="text-sm text-muted">{formatDateTime(game.starts_at)}</p>
      </div>
      <p className="mt-1 text-xs text-secondary">
        {picked} of {members.length} picked
      </p>

      <ul className="mt-4 divide-y divide-line border-t border-line">
        {members.map((member) => (
          <li key={member.id} className="py-2.5">
            <form action={setPickAction.bind(null, game.id, member.id)} className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 truncate text-sm">{member.display_name}</span>
              <SaveStatus savedLabel="Saved" />
              <span className="w-48 shrink-0 sm:w-56">
                <TeamPickSelect
                  name="pickedTeamId"
                  sport={game.sport}
                  value={pickByKey.get(`${game.id}:${member.id}`) ?? ""}
                  options={options}
                  ariaLabel={`Pick for ${member.display_name}, ${game.away_team} at ${game.home_team}`}
                  saveLabel="Save pick"
                />
              </span>
            </form>
          </li>
        ))}
      </ul>
    </article>
  )
}

function groupByWeek(games: Game[]) {
  const groups = new Map<string, { key: string; label: string; games: Game[] }>()
  for (const game of games) {
    const key = `${game.season_label}-${game.sport}-${game.week_label}`.replace(/[^a-zA-Z0-9-]/g, "")
    const existing = groups.get(key)
    if (existing) existing.games.push(game)
    else groups.set(key, { key, label: `${game.sport} · ${game.week_label} · ${game.season_label}`, games: [game] })
  }
  return [...groups.values()]
}

function teamLabel(sport: string, team: string) {
  return findTeam(sport, team)?.label ?? team
}
