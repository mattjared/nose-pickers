import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { SportTabs } from "@/components/sport-tabs"
import { WeekSelect } from "@/components/week-select"
import { appConfigured } from "@/lib/db"
import { getCurrentMember, getFamilyMembers, getGames, getPicks } from "@/lib/family"
import { buildWeeks, byStart, first, rankOf, sportsOf, tally, type Tally } from "@/lib/slate"

export const metadata: Metadata = { title: "Scoreboard · Nose Pickers" }

type Params = { sport?: string | string[]; season?: string | string[]; week?: string | string[] }

const FOCUS = "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]"

export default async function ScoreboardPage({ searchParams }: { searchParams: Promise<Params> }) {
  if (!appConfigured()) redirect("/")
  const { session, member: me } = await getCurrentMember()
  if (!session) redirect("/login")
  if (!me) redirect("/")

  const [params, allGames, members, picks] = await Promise.all([searchParams, getGames(), getFamilyMembers(), getPicks()])
  const games = byStart(allGames)
  const sports = sportsOf(games)

  // Default to the sport and season of the most recent game with a result, else the most recent game.
  const latest = games.findLast((game) => game.result_team_id) ?? games.at(-1)
  const asked = first(params.sport)
  const sport = asked && sports.includes(asked) ? asked : latest?.sport

  if (!sport) {
    return (
      <Shell lede="Scores show up here once there are games to pick.">
        <Link href="/" className={`button mt-8 ${FOCUS}`}>
          Go to picks
        </Link>
      </Shell>
    )
  }

  const sportGames = games.filter((game) => game.sport === sport)
  const seasons = [...new Set(sportGames.map((game) => game.season_label))].reverse()
  const askedSeason = first(params.season)
  const season = askedSeason && seasons.includes(askedSeason) ? askedSeason : sport === latest?.sport ? latest.season_label : seasons[0]!

  const seasonGames = sportGames.filter((game) => game.season_label === season)
  const weeks = buildWeeks(seasonGames)
  const week = weeks.find((entry) => entry.label === first(params.week)) ?? null

  const scope = week ? week.games : seasonGames
  const scopeName = week ? week.label : seasons.length > 1 ? `the ${season} ${sport} season` : `the ${sport} season`
  const standings = tally(members, picks, scope)
  const decided = scope.filter((game) => game.result_team_id).length

  return (
    <Shell lede={summary(standings, decided, scopeName, Boolean(week), me.id)}>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <SportTabs sports={sports} current={sport} path="/scoreboard" />
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {seasons.length > 1 ? (
            <WeekSelect action="/scoreboard" name="season" label="Season" value={season} options={seasons.map((entry) => ({ value: entry, label: entry }))} keep={{ sport }} />
          ) : null}
          <WeekSelect
            action="/scoreboard"
            label="Whole season or one week"
            value={week?.label ?? ""}
            options={[{ value: "", label: "Whole season" }, ...weeks.map((entry) => ({ value: entry.label, label: entry.label }))]}
            keep={{ sport, season }}
          />
        </div>
      </div>

      <Standings standings={standings} meId={me.id} decided={decided} total={scope.length} />

      {week ? (
        <p className="mt-6 text-sm">
          <Link href={`/?${new URLSearchParams({ sport, week: week.key })}`} className={`rounded-sm text-accent hover:underline ${FOCUS}`}>
            See every game and pick from {week.label}
          </Link>
        </p>
      ) : weeks.length > 1 ? (
        <WeekByWeek
          weeks={weeks.map((entry) => ({ label: entry.label, href: `/scoreboard?${new URLSearchParams({ sport, season, week: entry.label })}`, played: entry.games.some((game) => game.result_team_id), scores: new Map(tally(members, picks, entry.games).map((score) => [score.id, score.right])) }))}
          standings={standings}
          meId={me.id}
        />
      ) : null}
    </Shell>
  )
}

function Shell({ lede, children }: { lede: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
      <h1 className="text-[40px] leading-[1.05] font-semibold tracking-[-0.045em] sm:text-[56px]">Scoreboard</h1>
      <p className="mt-4 max-w-xl text-lg leading-7 text-pretty text-secondary">{lede}</p>
      {children}
    </main>
  )
}

/** One plain sentence about who is ahead. */
function summary(standings: Tally[], decided: number, scopeName: string, oneWeek: boolean, meId: string) {
  const top = standings[0]
  if (!decided || !top) return `No games in ${scopeName} have finished yet. One point for every winner you pick.`
  if (top.right === 0) return `Nobody has a point in ${scopeName} yet. One point for every winner you pick.`
  // "You and Nana", never "Nana and You".
  const leaders = standings.filter((entry) => entry.right === top.right).sort((a, b) => Number(b.id === meId) - Number(a.id === meId))
  const points = `${top.right} ${top.right === 1 ? "point" : "points"}`
  const who = (entry: Tally) => (entry.id === meId ? "You" : entry.name)
  if (leaders.length === 1) {
    const you = leaders[0]!.id === meId
    return oneWeek ? `${who(top)} won ${scopeName} with ${points}.` : `${who(top)} ${you ? "lead" : "leads"} ${scopeName} with ${points}.`
  }
  const names = leaders.length === 2 ? `${who(leaders[0]!)} and ${who(leaders[1]!)}` : `${leaders.length} players`
  return `${names} are tied at ${points} in ${scopeName}.`
}

function Standings({ standings, meId, decided, total }: { standings: Tally[]; meId: string; decided: number; total: number }) {
  if (!standings.length) return null
  return (
    <section className="mt-6" aria-label="Standings">
      <div className="overflow-hidden rounded-xl bg-white shadow-control">
        <div aria-hidden="true" className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs text-secondary shadow-hairline sm:px-5">
          <span>
            {decided} of {total} {total === 1 ? "game" : "games"} finished
          </span>
          <span>Points</span>
        </div>
        <ol>
          {standings.map((entry) => (
            <li key={entry.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 shadow-hairline last:shadow-none sm:px-5">
              <span className="text-base text-muted tabular-nums">{rankOf(standings, entry)}</span>
              <span className="min-w-0">
                <span className="block truncate text-lg leading-6 font-medium tracking-[-0.02em]">
                  {entry.name}
                  {entry.id === meId ? <span className="font-normal text-muted"> (you)</span> : null}
                </span>
                <span className="mt-0.5 block text-sm text-secondary">
                  {decided ? [`${entry.right} right`, `${entry.wrong} wrong`, entry.missed ? `${entry.missed} not picked` : null].filter(Boolean).join(" · ") : "No finished games yet"}
                </span>
              </span>
              <span className="text-[32px] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                <span className="sr-only">Points: </span>
                {entry.right}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Points for each player in each week, so a season can be read across. */
function WeekByWeek({ weeks, standings, meId }: { weeks: { label: string; href: string; played: boolean; scores: Map<string, number> }[]; standings: Tally[]; meId: string }) {
  const best = weeks.map((week) => (week.played ? Math.max(0, ...week.scores.values()) : 0))
  return (
    <section className="mt-14" aria-labelledby="week-by-week">
      <h2 id="week-by-week" className="text-2xl leading-8 font-semibold tracking-[-0.035em]">
        Week by week
      </h2>
      <p className="mt-1 text-base text-secondary">Points in each week. The best score of the week is in bold. Choose a week to see it on its own.</p>
      <div className="mt-5 overflow-x-auto rounded-xl bg-white shadow-control">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="text-xs text-secondary [&>*]:border-b [&>*]:border-line">
              <th scope="col" className="sticky left-0 bg-white px-4 py-2.5 text-left font-normal sm:px-5">
                Player
              </th>
              {weeks.map((week) => (
                <th key={week.label} scope="col" className="px-3 py-2.5 text-right font-normal whitespace-nowrap">
                  <Link href={week.href} className={`rounded-sm text-accent hover:underline ${FOCUS}`}>
                    {week.label}
                  </Link>
                </th>
              ))}
              <th scope="col" className="px-4 py-2.5 text-right font-normal sm:px-5">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {standings.map((entry) => (
              <tr key={entry.id} className="[&>*]:border-b [&>*]:border-line last:[&>*]:border-b-0">
                <th scope="row" className="sticky left-0 max-w-40 truncate bg-white px-4 py-3.5 text-left text-base font-medium sm:px-5">
                  {entry.name}
                  {entry.id === meId ? <span className="font-normal text-muted"> (you)</span> : null}
                </th>
                {weeks.map((week, index) => {
                  const score = week.scores.get(entry.id) ?? 0
                  return (
                    <td key={week.label} className={`px-3 py-3.5 text-right tabular-nums ${week.played && score > 0 && score === best[index] ? "font-semibold text-ink" : "text-secondary"}`}>
                      {week.played ? score : <span className="text-muted">–</span>}
                    </td>
                  )
                })}
                <td className="px-4 py-3.5 text-right text-base font-semibold tabular-nums sm:px-5">{entry.right}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
