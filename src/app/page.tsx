import Link from "next/link"
import { Landing } from "@/app/landing"
import { GameCard, type GameCardData, type GameSide } from "@/components/game-card"
import { SportTabs } from "@/components/sport-tabs"
import { WeekSelect } from "@/components/week-select"
import { dayKey, formatDay, formatTime } from "@/lib/dates"
import { appConfigured } from "@/lib/db"
import { getCurrentMember, getFamilyMembers, getGames, getPicks, isAdmin, type Game, type Pick } from "@/lib/family"
import { buildWeeks, byStart as inStartOrder, first, sportsOf, type Week } from "@/lib/slate"
import { findTeam } from "@/lib/teams"

type Params = { sport?: string | string[]; week?: string | string[] }
type Member = { id: string; display_name: string }
const FOCUS = "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]"

export default async function PicksPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams

  if (!appConfigured()) {
    if (process.env.NODE_ENV === "production") return <SetupNotice />
    return <PicksView {...previewData()} params={params} admin={false} preview />
  }

  const { session, member } = await getCurrentMember()
  // Signed-out visitors get the marketing page, not a jump to the sign-in form.
  if (!session) return <Landing />
  // Every account becomes a player automatically; this only shows if that step failed.
  if (!member) return <SetupTrouble name={session.user.name} />

  const [games, members, picks, admin] = await Promise.all([getGames(), getFamilyMembers(), getPicks(), isAdmin(session)])
  return <PicksView me={member} members={members} games={games} picks={picks} params={params} admin={admin} />
}

function PicksView({
  me,
  members,
  games,
  picks,
  params,
  admin,
  preview = false,
}: {
  me: Member
  members: Member[]
  games: Game[]
  picks: Pick[]
  params: Params
  admin: boolean
  preview?: boolean
}) {
  const now = Date.now()
  const locked = (game: Game) => Date.parse(game.starts_at) <= now
  const byStart = inStartOrder(games)

  // Which sport: the one asked for, else the one with the next game to pick, else the most recent.
  const sports = sportsOf(byStart)
  const asked = first(params.sport)
  const sport = (asked && sports.includes(asked) ? asked : null) ?? byStart.find((game) => !locked(game))?.sport ?? byStart.at(-1)?.sport ?? null

  if (!sport) {
    return (
      <Shell me={me} preview={preview} title="No games yet" lede="Games show up here as soon as they’re added. Check back soon.">
        {admin ? (
          <Link href="/admin/games" className={`button button-primary mt-8 ${FOCUS}`}>
            Add games
          </Link>
        ) : null}
      </Shell>
    )
  }

  // Which week: the one asked for, else the first with a game still open, else the latest.
  const sportGames = byStart.filter((game) => game.sport === sport)
  const weeks = buildWeeks(sportGames)
  const indexOf = (test: (entry: Week) => boolean) => {
    const index = weeks.findIndex(test)
    return index >= 0 ? index : null
  }
  const weekIndex = indexOf((entry) => entry.key === first(params.week)) ?? indexOf((entry) => entry.games.some((game) => !locked(game))) ?? weeks.length - 1
  const week = weeks[weekIndex]!

  const myPicks = new Map(picks.filter((pick) => pick.member_id === me.id).map((pick) => [pick.game_id, pick.picked_team_id]))
  const nameOf = new Map(members.map((member) => [member.id, member.id === me.id ? "You" : member.display_name]))
  const pickers = (game: Game, teamId: string) =>
    locked(game)
      ? picks
        .filter((pick) => pick.game_id === game.id && pick.picked_team_id === teamId && nameOf.has(pick.member_id))
        .map((pick) => nameOf.get(pick.member_id)!)
        .sort((a, b) => (a === "You" ? -1 : b === "You" ? 1 : a.localeCompare(b)))
      : []

  const side = (game: Game, home: boolean): GameSide => {
    const team = home ? game.home_team : game.away_team
    const id = home ? game.home_team_id : game.away_team_id
    const known = findTeam(game.sport, team)
    return {
      id,
      team,
      city: known?.city ?? "",
      name: known?.name ?? team,
      logoUrl: home ? game.home_team_logo_url : game.away_team_logo_url,
      score: home ? game.home_score : game.away_score,
      pickers: pickers(game, id),
    }
  }

  const days = new Map<string, { label: string; cards: GameCardData[] }>()
  for (const game of week.games) {
    const key = dayKey(game.starts_at)
    const day = days.get(key) ?? { label: formatDay(game.starts_at), cards: [] }
    day.cards.push({
      id: game.id,
      sport: game.sport,
      time: formatTime(game.starts_at),
      locked: locked(game),
      away: side(game, false),
      home: side(game, true),
      myPick: myPicks.get(game.id) ?? null,
      winnerId: game.result_team_id,
    })
    days.set(key, day)
  }

  const open = week.games.filter((game) => !locked(game))
  const picked = open.filter((game) => myPicks.has(game.id)).length
  const finals = week.games.filter((game) => game.result_team_id)
  const right = finals.filter((game) => myPicks.get(game.id) === game.result_team_id).length

  const { title, lede } = open.length
    ? picked < open.length
      ? { title: "Pick your winners", lede: "Tap the team you think will win each game. You can change your mind any time before a game starts." }
      : { title: "You’re all set", lede: "Every pick is in. To change one, just tap the other team before that game starts." }
    : finals.length
      ? { title: `You got ${right} of ${finals.length} right`, lede: `Here’s who picked what in ${week.label}. The scoreboard has everyone’s points.` }
      : { title: "The games are on", lede: "Picks are locked. Winners show up here when the games end." }

  const href = (nextSport: string, nextWeek?: string) => `/?${new URLSearchParams(nextWeek ? { sport: nextSport, week: nextWeek } : { sport: nextSport })}`
  const earlier = weeks[weekIndex - 1]
  const later = weeks[weekIndex + 1]

  return (
    <Shell me={me} preview={preview} title={title} lede={lede}>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <SportTabs sports={sports} current={sport} path="/" />
        <div className="flex min-w-0 items-center gap-1.5">
          <Step href={earlier ? href(sport, earlier.key) : undefined} label={earlier ? `Earlier: ${earlier.label}` : "No earlier weeks"} direction="back" />
          <WeekSelect value={week.key} options={weeks.map((entry) => ({ value: entry.key, label: entry.label }))} keep={{ sport }} />
          <Step href={later ? href(sport, later.key) : undefined} label={later ? `Later: ${later.label}` : "No later weeks"} direction="forward" />
        </div>
      </div>

      {open.length ? (
        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <p>Tap or click the team you think will win each game and that's it. You can change your mind any time before a game starts. </p>
            <p className="font-medium">
              {picked} of {open.length} picked
            </p>
            <p className={picked === open.length ? "text-positive" : "text-secondary"}>{picked === open.length ? "All done" : `${open.length - picked} to go`}</p>
          </div>
          <div role="progressbar" aria-label="Picks made" aria-valuemin={0} aria-valuemax={open.length} aria-valuenow={picked} className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className={`h-full rounded-full transition-[width] duration-300 ${picked === open.length ? "bg-positive" : "bg-ink"}`} style={{ width: `${(picked / open.length) * 100}%` }} />
          </div>
        </div>
      ) : null}

      {[...days.entries()].map(([key, day]) => (
        <section key={key} className="mt-10" aria-labelledby={`day-${key}`}>
          <h2 id={`day-${key}`} className="px-1 text-sm font-medium text-secondary">
            {day.label}
          </h2>
          <div className="mt-3 grid gap-3">
            {day.cards.map((card) => (
              <GameCard key={card.id} game={card} memberId={me.id} preview={preview} />
            ))}
          </div>
        </section>
      ))}

    </Shell>
  )
}

function Shell({ me, preview, title, lede, children }: { me: Member; preview: boolean; title: string; lede: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
      {preview ? <p className="mb-8 rounded-lg bg-white px-4 py-3 text-sm text-secondary shadow-control">Preview with sample games. Connect the database to save picks and scores.</p> : null}
      <p className="text-sm text-secondary">{preview ? "Family picks" : `Hi, ${me.display_name}`}</p>
      <h1 className="mt-3 text-[40px] leading-[1.05] font-semibold tracking-[-0.045em] text-balance sm:text-[56px]">{title}</h1>
      <p className="mt-4 max-w-xl text-lg leading-7 text-pretty text-secondary">{lede}</p>
      {children}
    </main>
  )
}

function Step({ href, label, direction }: { href?: string; label: string; direction: "back" | "forward" }) {
  const arrow = (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={direction === "back" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"} />
    </svg>
  )
  if (!href) {
    return (
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-md text-muted opacity-40 shadow-control">
        {arrow}
      </span>
    )
  }
  return (
    <Link href={href} aria-label={label} title={label} className={`grid size-10 shrink-0 place-items-center rounded-md bg-white text-ink shadow-control-strong transition-colors hover:bg-line ${FOCUS}`}>
      {arrow}
    </Link>
  )
}

function SetupNotice() {
  return (
    <main className="mx-auto max-w-[720px] px-6 py-16">
      <h1 className="text-[40px] leading-none font-semibold tracking-[-0.0475em]">Connect the database</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-secondary">Add the Supabase Postgres variables from the README in Vercel, then invite the family.</p>
      <Link href="/login" className="button button-primary mt-8">
        Open sign in
      </Link>
    </main>
  )
}

function SetupTrouble({ name }: { name: string }) {
  return (
    <main className="mx-auto max-w-[720px] px-6 py-16">
      <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.04em]">Almost there, {name}.</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-secondary">Your account is ready, but we couldn’t finish setting you up to pick. Reload this page to try again.</p>
    </main>
  )
}

/** Sample data for local development without a database. */
function previewData() {
  const hour = 60 * 60 * 1000
  const season = String(new Date().getFullYear())
  const game = (id: string, sport: string, week: string, away: string, home: string, offsetHours: number, winner?: "away" | "home"): Game => ({
    id,
    sport,
    season_label: season,
    week_label: week,
    away_team_id: `${id}-away`,
    home_team_id: `${id}-home`,
    away_team: away,
    home_team: home,
    away_team_logo_url: null,
    home_team_logo_url: null,
    starts_at: new Date(Date.now() + offsetHours * hour).toISOString(),
    result_team_id: winner ? `${id}-${winner}` : null,
    result_team: winner ? (winner === "away" ? away : home) : null,
    result_team_logo_url: null,
    home_score: null,
    away_score: null,
  })
  const pick = (gameId: string, memberId: string, sideName: "away" | "home"): Pick => ({ game_id: gameId, member_id: memberId, picked_team_id: `${gameId}-${sideName}`, picked_team: "", picked_team_logo_url: null })

  return {
    me: { id: "you", display_name: "Sam" },
    members: [
      { id: "you", display_name: "Sam" },
      { id: "dad", display_name: "Dad" },
      { id: "nana", display_name: "Nana" },
    ],
    games: [
      game("p1", "NFL", "Week 15", "Detroit Lions", "Minnesota Vikings", -170, "away"),
      game("p2", "NFL", "Week 15", "Dallas Cowboys", "New York Giants", -166, "home"),
      game("p3", "NFL", "Week 16", "Green Bay Packers", "Chicago Bears", 30),
      game("p4", "NFL", "Week 16", "Buffalo Bills", "Denver Broncos", 34),
      game("p5", "NFL", "Week 16", "Los Angeles Rams", "Seattle Seahawks", 54),
      game("p6", "NBA", "Christmas Day", "Chicago Bulls", "Cleveland Cavaliers", 40),
    ],
    picks: [
      pick("p1", "you", "away"),
      pick("p1", "dad", "home"),
      pick("p1", "nana", "away"),
      pick("p2", "you", "away"),
      pick("p2", "dad", "home"),
      pick("p3", "you", "away"),
    ],
  }
}
