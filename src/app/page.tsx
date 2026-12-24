import Link from "next/link"
import { redirect } from "next/navigation"
import { savePickAction } from "@/app/actions"
import { TeamInline, TeamPickButton } from "@/components/team-mark"
import { appConfigured } from "@/lib/db"
import { getCurrentMember, getFamilyMembers, getGames, getPicks, isAdmin, type Game, type Pick } from "@/lib/family"
import { findTeam } from "@/lib/teams"

type Leader = { name: string; points: number }
type MemberOption = { id: string; display_name: string }

export default async function PicksPage() {
  if (!appConfigured()) {
    if (process.env.NODE_ENV === "production") return <SetupNotice />
    return <PreviewDashboard />
  }

  const { session, member } = await getCurrentMember()
  if (!session) redirect("/login")
  if (!member) return <PendingAccess name={session.user.name} />

  const [games, members, picks] = await Promise.all([getGames(), getFamilyMembers(), getPicks()])
  const admin = await isAdmin(session)

  return (
    <PicksView
      name={member.display_name}
      admin={admin}
      memberId={member.id}
      members={members}
      games={games}
      picks={picks}
      leaders={getLeaders(games, members, picks)}
    />
  )
}

function PicksView({
  name,
  admin,
  memberId,
  members,
  games,
  picks,
  leaders,
  preview = false,
  notice,
}: {
  name: string
  admin: boolean
  memberId: string
  members: MemberOption[]
  games: Game[]
  picks: Pick[]
  leaders: Leader[]
  preview?: boolean
  notice?: string
}) {
  const pickMap = new Map(picks.map((pick) => [pick.game_id + ":" + pick.member_id, pick.picked_team_id]))
  const openGames = games.filter((game) => Date.parse(game.starts_at) > Date.now())
  const needsPick = openGames.filter((game) => !pickMap.get(game.id + ":" + memberId))
  const featured = needsPick[0] ?? openGames[0] ?? null
  const rest = games.filter((game) => game.id !== featured?.id)
  const myFeaturedPick = featured ? pickMap.get(featured.id + ":" + memberId) : undefined

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pt-12 pb-24 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-sm text-secondary">{featured ? slateLabel(featured) : "Family picks"}</p>
          <h1 className="mt-2 text-[40px] leading-none font-semibold tracking-[-0.0475em] text-balance sm:text-5xl">
            {headline(featured, leaders, games.length)}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-6 text-pretty text-secondary">
            {notice ?? (name ? `Hi ${name}. ${lede(featured, myFeaturedPick)}` : lede(featured, myFeaturedPick))}
          </p>
        </div>
        {admin ? (
          <Link href="/admin" className="button shrink-0">
            Manage games
          </Link>
        ) : null}
      </div>

      {featured ? (
        <form action={preview ? undefined : savePickAction} className="mt-8">
          <input type="hidden" name="gameId" value={featured.id} />
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-secondary">{formatDate(featured.starts_at)}</p>
            <GameStatus game={featured} />
          </div>
          {admin && !preview ? <MemberSelect members={members} memberId={memberId} /> : null}
          {!admin || preview ? <input type="hidden" name="memberId" value={memberId} /> : null}
          <Matchup sport={featured.sport} away={featured.away_team} awayTeamId={featured.away_team_id} awayLogoUrl={featured.away_team_logo_url} home={featured.home_team} homeTeamId={featured.home_team_id} homeLogoUrl={featured.home_team_logo_url} selected={myFeaturedPick} locked={isLocked(featured)} preview={preview} layout="hero" />
          <GameResult game={featured} />
          <FamilyPicks game={featured} members={members} picks={picks} show={admin && !preview} />
        </form>
      ) : null}

      {rest.length ? (
        <section className="mt-16" aria-labelledby="other-games">
          <h2 id="other-games" className="text-sm font-medium tracking-[-0.02em]">
            Other games
          </h2>
          <div className="mt-4">
            {rest.map((game) => (
              <GameRow
                key={game.id}
                game={game}
                myPick={pickMap.get(game.id + ":" + memberId)}
                memberId={memberId}
                members={members}
                picks={picks}
                admin={admin}
                preview={preview}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-16" aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="text-sm font-medium tracking-[-0.02em]">
          Family standings
        </h2>
        <p className="mt-2 text-sm text-secondary">One point for each correct pick. Ties score nothing.</p>
        <Standings leaders={leaders} you={name} />
      </section>
    </main>
  )
}

function GameRow({
  game,
  myPick,
  memberId,
  members,
  picks,
  admin,
  preview,
}: {
  game: Game
  myPick?: string
  memberId: string
  members: MemberOption[]
  picks: Pick[]
  admin: boolean
  preview: boolean
}) {
  return (
    <article className="grid gap-4 py-6 shadow-hairline lg:grid-cols-[220px_minmax(0,1fr)] lg:items-center">
      <div>
        <p className="text-sm text-ink">{slateLabel(game)}</p>
        <p className="mt-1 text-sm text-secondary">{formatDate(game.starts_at)}</p>
        <div className="mt-2">
          <GameStatus game={game} />
        </div>
      </div>
      <form action={preview ? undefined : savePickAction}>
        <input type="hidden" name="gameId" value={game.id} />
        {admin && !preview ? <MemberSelect members={members} memberId={memberId} /> : <input type="hidden" name="memberId" value={memberId} />}
        <Matchup sport={game.sport} away={game.away_team} awayTeamId={game.away_team_id} awayLogoUrl={game.away_team_logo_url} home={game.home_team} homeTeamId={game.home_team_id} homeLogoUrl={game.home_team_logo_url} selected={myPick} locked={isLocked(game)} preview={preview} layout="row" />
        <GameResult game={game} />
        <FamilyPicks game={game} members={members} picks={picks} show={admin && !preview} />
      </form>
    </article>
  )
}

function Matchup({
  sport,
  away,
  awayTeamId,
  awayLogoUrl,
  home,
  homeTeamId,
  homeLogoUrl,
  selected,
  locked,
  preview,
  layout,
}: {
  sport: string
  away: string
  awayTeamId: string
  awayLogoUrl: string | null
  home: string
  homeTeamId: string
  homeLogoUrl: string | null
  selected?: string
  locked: boolean
  preview: boolean
  layout: "hero" | "row"
}) {
  return (
    <div className={layout === "hero" ? "grid grid-cols-2 items-stretch gap-2 sm:gap-3" : "grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"}>
      <TeamPickButton sport={sport} team={away} teamId={awayTeamId} logoUrl={awayLogoUrl} selected={selected === awayTeamId} locked={locked} preview={preview} layout={layout} side="Away" />
      {layout === "row" ? <span className="text-center text-xs text-muted">at</span> : null}
      <TeamPickButton sport={sport} team={home} teamId={homeTeamId} logoUrl={homeLogoUrl} selected={selected === homeTeamId} locked={locked} preview={preview} layout={layout} side="Home" />
    </div>
  )
}

function MemberSelect({ members, memberId }: { members: MemberOption[]; memberId: string }) {
  return (
    <label className="mb-3 flex flex-wrap items-center gap-2 text-sm text-secondary">
      Admin pick for
      <select name="memberId" defaultValue={memberId} className="field h-8 w-auto pr-8">
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.display_name}
          </option>
        ))}
      </select>
    </label>
  )
}

function GameResult({ game }: { game: Game }) {
  if (!game.result_team_id) return null
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-secondary">
      <span>Winner</span><TeamInline sport={game.sport} team={game.result_team ?? ""} logoUrl={game.result_team_logo_url} />
      {game.home_score !== null && game.away_score !== null ? (
        <span className="text-muted">(final score {game.away_score}–{game.home_score})</span>
      ) : null}
    </p>
  )
}

function FamilyPicks({ game, members, picks, show }: { game: Game; members: MemberOption[]; picks: Pick[]; show: boolean }) {
  if (!show) return null
  const rows = picks.filter((pick) => pick.game_id === game.id)
  if (!rows.length) return null
  return (
    <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-secondary">
      {rows.map((pick) => {
        const pickedBy = members.find((item) => item.id === pick.member_id)?.display_name
        if (!pickedBy) return null
        return (
          <span key={pick.member_id}>
            {pickedBy} <TeamInline sport={game.sport} team={pick.picked_team} logoUrl={pick.picked_team_logo_url} />
          </span>
        )
      })}
    </p>
  )
}

function GameStatus({ game }: { game: Game }) {
  const final = game.result_team_id !== null
  const locked = isLocked(game)
  const label = final ? "Final" : locked ? "Locked" : "Open"
  const color = final ? "bg-positive" : locked ? "bg-muted" : "bg-accent"
  return (
    <span className="inline-flex items-center gap-2 text-sm text-secondary">
      <span aria-hidden="true" className={`size-2.5 rounded-full ${color}`} />
      {label}
    </span>
  )
}

function Standings({ leaders, you }: { leaders: Leader[]; you: string }) {
  if (!leaders.length) {
    return <p className="mt-4 text-sm text-secondary">Standings appear after the first game is scored.</p>
  }
  const top = leaders[0]?.points ?? 0
  return (
    <ol className="mt-4">
      {leaders.map((leader, index) => {
        const width = top > 0 ? (leader.points / top) * 100 : 0
        const yours = leader.name === you
        return (
          <li key={leader.name} className="grid grid-cols-[1.25rem_minmax(4.5rem,11rem)_minmax(0,1fr)_2.25rem] items-center gap-3 py-3 shadow-hairline">
            <span className="text-sm text-muted tabular-nums">{index + 1}</span>
            <span className={"truncate text-sm " + (yours ? "font-medium text-ink" : "text-ink")}>{leader.name}</span>
            <span className="block h-2 bg-line" aria-hidden="true">
              <span className="block h-full bg-ink" style={{ width: width + "%" }} />
            </span>
            <span className="text-right text-sm font-medium tabular-nums">{leader.points}</span>
          </li>
        )
      })}
    </ol>
  )
}

function getLeaders(games: Game[], members: Awaited<ReturnType<typeof getFamilyMembers>>, picks: Pick[]) {
  const score = new Map(members.map((item) => [item.id, { name: item.display_name, points: 0 }]))
  const byId = new Map(games.map((game) => [game.id, game]))
  for (const pick of picks) {
    const game = byId.get(pick.game_id)
    const standing = score.get(pick.member_id)
    if (!game || !standing || !game.result_team_id) continue
    if (pick.picked_team_id === game.result_team_id) standing.points += 1
  }
  return [...score.values()].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
}

function nickname(sport: string, team: string) {
  return findTeam(sport, team)?.name ?? team
}

function slateLabel(game: Game) {
  return `${game.sport}, ${game.week_label}`
}

function isLocked(game: Game) {
  return Date.parse(game.starts_at) <= Date.now()
}

function headline(featured: Game | null, leaders: Leader[], gameCount: number) {
  if (featured) return `${nickname(featured.sport, featured.away_team)} at ${nickname(featured.sport, featured.home_team)}`
  if (!gameCount) return "No games yet"
  const top = leaders[0]
  if (!top || top.points === 0) return "No games open"
  const tied = leaders.filter((leader) => leader.points === top.points)
  if (tied.length === 1) return `${top.name} leads`
  return "Standings are tied"
}

function lede(featured: Game | null, myPick?: string) {
  if (!featured) return "Every open game is in. Standings update when a score is final."
  const when = formatDate(featured.starts_at)
  if (myPick) return `You picked the ${nickname(featured.sport, myPick)}. Change it any time before ${when}.`
  return `Pick a side before ${when}. It locks when the game starts.`
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value))
}

function SetupNotice() {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-16">
      <h1 className="text-[40px] leading-none font-semibold tracking-[-0.0475em]">Connect the database</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-secondary">
        Add the Supabase Postgres variables from the README in Vercel, then invite the family.
      </p>
      <Link href="/login" className="button button-primary mt-8">
        Open sign in
      </Link>
    </main>
  )
}

function PreviewDashboard() {
  const soon = new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString()
  const later = new Date(Date.now() + 60 * 60 * 60 * 1000).toISOString()
  const games: Game[] = [
    {
      id: "preview-nfl",
      sport: "NFL",
      season_label: String(new Date().getFullYear()),
      week_label: "Week 16",
      away_team_id: "preview-packers",
      home_team_id: "preview-bears",
      away_team: "Green Bay Packers",
      away_team_logo_url: null,
      home_team: "Chicago Bears",
      home_team_logo_url: null,
      result_team_id: null,
      result_team: null,
      result_team_logo_url: null,
      starts_at: soon,
      home_score: null,
      away_score: null,
    },
    {
      id: "preview-nba",
      sport: "NBA",
      season_label: String(new Date().getFullYear()),
      week_label: "Tonight",
      away_team_id: "preview-bulls",
      home_team_id: "preview-cavs",
      away_team: "Chicago Bulls",
      away_team_logo_url: null,
      home_team: "Cleveland Cavaliers",
      home_team_logo_url: null,
      result_team_id: null,
      result_team: null,
      result_team_logo_url: null,
      starts_at: later,
      home_score: null,
      away_score: null,
    },
  ]
  return (
    <PicksView
      name=""
      admin={false}
      memberId="preview"
      members={[]}
      games={games}
      picks={[{ game_id: "preview-nfl", member_id: "preview", picked_team_id: "preview-packers", picked_team: "Green Bay Packers", picked_team_logo_url: null }]}
      leaders={[]}
      preview
      notice="Preview only. Connect the database to save picks, scores, and standings."
    />
  )
}

function PendingAccess({ name }: { name: string }) {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-16">
      <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.04em]">Thanks, {name}.</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-secondary">
        Your account is ready. Ask the family admin to add you before you can make a pick.
      </p>
    </main>
  )
}
