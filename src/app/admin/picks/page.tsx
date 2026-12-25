import { redirect } from "next/navigation"
import { setPickAction } from "@/app/actions"
import { AdminHeading } from "@/app/admin/admin-nav"
import { SaveStatus, TeamPickSelect } from "@/components/auto-select"
import { TeamLogo } from "@/components/team-mark"
import { WeekSelect } from "@/components/week-select"
import { requireAdminPage } from "@/lib/admin-page"
import { formatDateTime } from "@/lib/dates"
import { appConfigured } from "@/lib/db"
import { getFamilyMembers, getGames, getPicks, type FamilyMember, type Game } from "@/lib/family"
import { byStart, first } from "@/lib/slate"
import { findTeam } from "@/lib/teams"

export default async function PickManagerPage({ searchParams }: { searchParams: Promise<{ week?: string | string[] }> }) {
  if (!appConfigured()) redirect("/")
  await requireAdminPage()
  const [params, games, members, picks] = await Promise.all([searchParams, getGames(), getFamilyMembers(), getPicks()])
  const now = Date.now()
  const started = (game: Game) => Date.parse(game.starts_at) <= now
  const pickByKey = new Map(picks.map((pick) => [`${pick.game_id}:${pick.member_id}`, pick.picked_team_id]))

  // One week at a time: the one asked for, else the first with a game still open, else the latest.
  const weeks = groupByWeek(byStart(games))
  const week = weeks.find((entry) => entry.key === first(params.week)) ?? weeks.find((entry) => entry.games.some((game) => !started(game))) ?? weeks.at(-1)
  const openGames = week?.games.filter((game) => !started(game)) ?? []
  const missing = openGames.reduce((total, game) => total + members.filter((member) => !pickByKey.has(`${game.id}:${member.id}`)).length, 0)

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
      <AdminHeading
        active="/admin/picks"
        title="Enter picks"
        description="Every player has one dropdown per game. Choose a team and it saves right away. Players can’t change a pick once a game starts, but you can, here."
      />

      {!members.length ? (
        <p className="mt-10 rounded-lg bg-white p-5 text-sm text-secondary shadow-hairline">Add a player in Players before entering picks.</p>
      ) : !week ? (
        <p className="mt-10 rounded-lg bg-white p-5 text-sm text-secondary shadow-hairline">There are no games yet. Add them in Games.</p>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <WeekSelect action="/admin/picks" label="Week" value={week.key} options={weeks.map((entry) => ({ value: entry.key, label: entry.label }))} />
            <p className="text-sm text-secondary">
              {openGames.length ? (
                <>
                  {openGames.length} {openGames.length === 1 ? "game" : "games"} still open ·{" "}
                  {missing ? <span className="font-medium text-ink">{missing} {missing === 1 ? "pick" : "picks"} missing</span> : <span className="font-medium text-positive">every pick is in</span>}
                </>
              ) : (
                "Every game this week has started"
              )}
            </p>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {week.games.map((game) => (
              <GameCard key={game.id} game={game} members={members} pickByKey={pickByKey} started={started(game)} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}

function GameCard({ game, members, pickByKey, started }: { game: Game; members: FamilyMember[]; pickByKey: Map<string, string>; started: boolean }) {
  const options = [
    { value: "", label: "No pick" },
    { value: game.away_team_id, label: `${teamLabel(game.sport, game.away_team)} (away)`, team: game.away_team, logoUrl: game.away_team_logo_url },
    { value: game.home_team_id, label: `${teamLabel(game.sport, game.home_team)} (home)`, team: game.home_team, logoUrl: game.home_team_logo_url },
  ]
  const picked = members.filter((member) => pickByKey.has(`${game.id}:${member.id}`)).length

  return (
    <article className="min-w-0 rounded-xl bg-white p-4 shadow-control sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="flex max-w-full min-w-0 items-center gap-2 text-base font-medium">
          <TeamLogo sport={game.sport} team={game.away_team} logoUrl={game.away_team_logo_url} size={24} />
          <span className="truncate">{findTeam(game.sport, game.away_team)?.name ?? game.away_team}</span>
          <span className="shrink-0 text-xs font-normal text-muted">at</span>
          <TeamLogo sport={game.sport} team={game.home_team} logoUrl={game.home_team_logo_url} size={24} />
          <span className="truncate">{findTeam(game.sport, game.home_team)?.name ?? game.home_team}</span>
        </h3>
        <p className="text-sm text-muted">{formatDateTime(game.starts_at)}</p>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-secondary">
        <span>
          {picked} of {members.length} picked
        </span>
        {started ? (
          <span className="rounded-full bg-canvas px-2 py-0.5 font-medium text-ink shadow-control">
            {game.result_team ? `Final · ${findTeam(game.sport, game.result_team)?.name ?? game.result_team} won` : "Started"} · only you can change these
          </span>
        ) : null}
      </p>

      <ul className="mt-4 divide-y divide-line border-t border-line">
        {members.map((member) => (
          <li key={member.id} className="py-2.5">
            <form action={setPickAction.bind(null, game.id, member.id)} className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 truncate text-sm">{member.display_name}</span>
              <SaveStatus savedLabel="Saved" />
              <span className="w-44 shrink-0 sm:w-56">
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
  const manySeasons = new Set(games.map((game) => game.season_label)).size > 1
  const groups = new Map<string, { key: string; label: string; games: Game[] }>()
  for (const game of games) {
    const key = `${game.season_label}-${game.sport}-${game.week_label}`.replace(/[^a-zA-Z0-9-]/g, "")
    const existing = groups.get(key)
    if (existing) existing.games.push(game)
    else groups.set(key, { key, label: `${game.sport} · ${game.week_label}${manySeasons ? ` · ${game.season_label}` : ""}`, games: [game] })
  }
  return [...groups.values()]
}

function teamLabel(sport: string, team: string) {
  return findTeam(sport, team)?.label ?? team
}
