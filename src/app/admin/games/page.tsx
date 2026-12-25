import { redirect } from "next/navigation"
import { addTeamAction, saveGameScoreAction, setGameWinnerAction } from "@/app/admin/actions"
import { AdminHeading } from "@/app/admin/admin-nav"
import { GameForm } from "@/app/admin/game-form"
import { SaveStatus, TeamPickSelect } from "@/components/auto-select"
import { TeamLogo } from "@/components/team-mark"
import { requireAdminPage } from "@/lib/admin-page"
import { formatDateTime } from "@/lib/dates"
import { appConfigured } from "@/lib/db"
import { getGames, getTeams, type Game } from "@/lib/family"
import { findTeam } from "@/lib/teams"

const SPORTS = ["NFL", "NBA", "MLB", "NHL", "WNBA", "Premier League", "NCAAF", "NCAAB", "Other"]

export default async function GamesPage() {
  if (!appConfigured()) redirect("/")
  await requireAdminPage()
  const [games, teams] = await Promise.all([getGames(), getTeams()])
  const seasons = new Set(games.map((game) => game.season_label)).size
  const started = (game: Game) => Date.parse(game.starts_at) <= Date.now()
  const awaiting = games.filter((game) => started(game) && !game.result_team_id).sort((a, b) => Date.parse(b.starts_at) - Date.parse(a.starts_at))
  const rest = games.filter((game) => !awaiting.includes(game))

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
      <AdminHeading active="/admin/games" title="Games & results" description="Create matchups by choosing saved teams. When a game ends, pick the winner from one dropdown — it saves on the spot, and the score is optional." />
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(16rem,0.7fr)_minmax(0,1.3fr)]">
        <section aria-labelledby="add-game">
          <h2 id="add-game" className="text-lg font-medium">Add a game</h2>
          <GameForm teams={teams} />
          <details className="mt-10 border-t border-line pt-5">
            <summary className="cursor-pointer text-base font-medium">Team catalog</summary>
            <p className="mt-2 text-sm leading-6 text-secondary">Add a team here once if it isn’t in the catalog. It will then be selectable for every matchup in that sport.</p>
            <form action={addTeamAction} className="mt-4 grid gap-3">
              <label className="grid gap-1.5 text-sm text-secondary">Sport<select name="sport" className="field">{SPORTS.map((sport) => <option key={sport}>{sport}</option>)}</select></label>
              <label className="grid gap-1.5 text-sm text-secondary">Team display name<input name="displayName" required maxLength={100} placeholder="Duke Blue Devils" className="field" /></label>
              <label className="grid gap-1.5 text-sm text-secondary">Logo URL, optional<input name="logoUrl" type="url" maxLength={500} placeholder="https://…" className="field" /></label>
              <label className="grid gap-1.5 text-sm text-secondary">City, optional<input name="city" maxLength={80} placeholder="Duke" className="field" /></label>
              <label className="grid gap-1.5 text-sm text-secondary">Short name, optional<input name="name" maxLength={80} placeholder="Blue Devils" className="field" /></label>
              <label className="grid gap-1.5 text-sm text-secondary">Abbreviation, optional<input name="abbreviation" maxLength={12} placeholder="DUKE" className="field" /></label>
              <button className="button justify-self-start">Save team</button>
            </form>
          </details>
        </section>

        <div className="grid gap-12">
          <section aria-labelledby="needs-result">
            <h2 id="needs-result" className="text-lg font-medium">Needs a result</h2>
            <p className="mt-1 text-sm text-secondary">
              {awaiting.length ? `${awaiting.length} finished ${awaiting.length === 1 ? "game is" : "games are"} waiting on a winner. Most recent first.` : "Every finished game has a winner. Standings are up to date."}
            </p>
            {awaiting.length ? (
              <div className="mt-4 divide-y divide-line border-y border-line">
                {awaiting.map((game) => <GameRow key={game.id} game={game} />)}
              </div>
            ) : null}
          </section>

          <section aria-labelledby="game-list">
            <h2 id="game-list" className="text-lg font-medium">All other games</h2>
            <p className="mt-1 text-sm text-secondary">{games.length} games across {seasons} {seasons === 1 ? "season or event" : "seasons or events"}.</p>
            {rest.length ? (
              <div className="mt-4 divide-y divide-line border-y border-line">
                {rest.map((game) => <GameRow key={game.id} game={game} />)}
              </div>
            ) : (
              <p className="mt-5 rounded-lg bg-white p-5 text-sm text-secondary shadow-hairline">No games yet. Add a matchup here, or load schedule rows into Supabase.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

function GameRow({ game }: { game: Game }) {
  return (
    <article className="py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-secondary">{game.season_label} · {game.sport} · {game.week_label}</p>
        <p className="text-sm text-muted">{formatDateTime(game.starts_at)}</p>
      </div>
      <p className="mt-2 flex min-w-0 items-center gap-2 text-sm font-medium">
        <TeamLogo sport={game.sport} team={game.away_team} logoUrl={game.away_team_logo_url} size={28} /><span className="truncate">{sideName(game.sport, game.away_team)}</span>
        <span className="shrink-0 text-xs font-normal text-muted">at</span>
        <TeamLogo sport={game.sport} team={game.home_team} logoUrl={game.home_team_logo_url} size={28} /><span className="truncate">{sideName(game.sport, game.home_team)}</span>
      </p>

      <form action={setGameWinnerAction.bind(null, game.id)} className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-xs text-secondary">Winner</span>
        <span className="w-64">
          <TeamPickSelect
            name="resultTeamId"
            sport={game.sport}
            value={game.result_team_id ?? ""}
            options={[
              { value: "", label: "Not entered" },
              { value: game.away_team_id, label: `${game.away_team} (away)`, team: game.away_team, logoUrl: game.away_team_logo_url },
              { value: game.home_team_id, label: `${game.home_team} (home)`, team: game.home_team, logoUrl: game.home_team_logo_url },
            ]}
            ariaLabel={`Winner of ${game.away_team} at ${game.home_team}`}
            saveLabel="Save winner"
          />
        </span>
        <SaveStatus savedLabel="Result saved" />
      </form>

      <details className="mt-3">
        <summary className="cursor-pointer text-xs text-secondary">Final score, optional</summary>
        <form action={saveGameScoreAction} className="mt-3 flex flex-wrap items-end gap-2">
          <input type="hidden" name="gameId" value={game.id} />
          <label className="grid gap-1 text-xs text-secondary">{game.away_team}<input aria-label={`${game.away_team} score, optional`} type="number" name="awayScore" min="0" max="999" defaultValue={game.away_score ?? ""} className="field h-9 w-20 px-2 text-center tabular-nums" /></label>
          <span className="pb-2 text-sm text-muted">–</span>
          <label className="grid gap-1 text-xs text-secondary">{game.home_team}<input aria-label={`${game.home_team} score, optional`} type="number" name="homeScore" min="0" max="999" defaultValue={game.home_score ?? ""} className="field h-9 w-20 px-2 text-center tabular-nums" /></label>
          <button className="button h-9">Save score</button>
        </form>
      </details>
    </article>
  )
}

function sideName(sport: string, team: string) { return findTeam(sport, team)?.name ?? team }
