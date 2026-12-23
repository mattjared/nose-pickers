import Link from "next/link"
import { redirect } from "next/navigation"
import { addFamilyMemberAction, linkAccountAction, saveScoreAction } from "@/app/admin/actions"
import { GameForm } from "@/app/admin/game-form"
import { TeamLogo } from "@/components/team-mark"
import { appConfigured, pool } from "@/lib/db"
import { getCurrentMember, getFamilyMembers, getGames, isAdmin } from "@/lib/family"
import { findTeam } from "@/lib/teams"

type Account = { id: string; name: string; email: string }
type Standing = { id: string; display_name: string; points: string; decided: string }

export default async function AdminPage() {
  if (!appConfigured()) redirect("/")
  const { session } = await getCurrentMember()
  if (!session) redirect("/login")
  if (!(await isAdmin(session))) redirect("/")

  const [games, members, accountsResult, picksResult, standingsResult] = await Promise.all([
    getGames(),
    getFamilyMembers(),
    pool.query<Account>(`SELECT u.id, u.name, u.email FROM "user" u LEFT JOIN family_members m ON m.user_id = u.id WHERE m.id IS NULL ORDER BY u.name`),
    pool.query<{ count: string }>(`SELECT count(*)::text AS count FROM picks`),
    pool.query<Standing>(
      `SELECT m.id, m.display_name,
         count(p.game_id) FILTER (
           WHERE g.home_score IS NOT NULL AND g.away_score IS NOT NULL AND g.home_score <> g.away_score
         )::text AS decided,
         count(p.game_id) FILTER (
           WHERE g.home_score IS NOT NULL AND g.away_score IS NOT NULL AND g.home_score <> g.away_score
             AND p.picked_team = CASE WHEN g.home_score > g.away_score THEN g.home_team ELSE g.away_team END
         )::text AS points
       FROM family_members m
       LEFT JOIN picks p ON p.member_id = m.id
       LEFT JOIN games g ON g.id = p.game_id
       GROUP BY m.id, m.display_name
       ORDER BY count(p.game_id) FILTER (
         WHERE g.home_score IS NOT NULL AND g.away_score IS NOT NULL AND g.home_score <> g.away_score
           AND p.picked_team = CASE WHEN g.home_score > g.away_score THEN g.home_team ELSE g.away_team END
       ) DESC, m.display_name ASC`,
    ),
  ])
  const accounts = accountsResult.rows
  const totalPicks = Number(picksResult.rows[0]?.count ?? 0)
  const scoredGames = games.filter((game) => game.home_score !== null && game.away_score !== null).length
  const topPoints = Number(standingsResult.rows[0]?.points ?? 0)

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pt-12 pb-24 sm:pt-16">
      <Link href="/" className="text-sm text-accent hover:underline">
        Back to picks
      </Link>
      <h1 className="mt-6 text-[40px] leading-none font-semibold tracking-[-0.0475em]">Manage the slate</h1>
      <p className="mt-4 max-w-xl text-base leading-6 text-secondary">Add matchups, enter final scores, and keep the family list current.</p>

      <dl className="mt-10 grid grid-cols-3 gap-6 pb-8 shadow-hairline">
        <Stat label="Games added" value={games.length} />
        <Stat label="Games scored" value={scoredGames} />
        <Stat label="Picks made" value={totalPicks} />
      </dl>

      <section className="mt-12" aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="text-sm font-medium tracking-[-0.02em]">
          Season standings
        </h2>
        <p className="mt-2 text-sm text-secondary">Correct picks from games with a winner. The count is points out of decided games.</p>
        {standingsResult.rows.length ? (
          <ol className="mt-4">
            {standingsResult.rows.map((item, index) => {
              const points = Number(item.points)
              const width = topPoints > 0 ? (points / topPoints) * 100 : 0
              return (
                <li key={item.id} className="grid grid-cols-[1.25rem_minmax(4.5rem,11rem)_minmax(0,1fr)_4.5rem] items-center gap-3 py-3 shadow-hairline">
                  <span className="text-sm text-muted tabular-nums">{index + 1}</span>
                  <span className="truncate text-sm">{item.display_name}</span>
                  <span className="block h-2 bg-line" aria-hidden="true">
                    <span className="block h-full bg-ink" style={{ width: width + "%" }} />
                  </span>
                  <span className="text-right text-sm tabular-nums text-secondary">
                    {points} / {item.decided}
                  </span>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-secondary">Add family members and score a game to see standings.</p>
        )}
      </section>

      <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <section>
          <h2 className="text-sm font-medium tracking-[-0.02em]">Add a matchup</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">Picks lock at the start time you enter.</p>
          <GameForm />
        </section>
        <section>
          <h2 className="text-sm font-medium tracking-[-0.02em]">Family members</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">Add a player without a login, or connect an account after they sign up.</p>
          <form action={addFamilyMemberAction} className="mt-6 grid gap-3">
            <input name="name" required maxLength={80} placeholder="Player name" aria-label="Player name" className="field" />
            <input name="email" type="email" maxLength={254} placeholder="Email, optional" aria-label="Email, optional" className="field" />
            <button className="button justify-self-start">Add family member</button>
          </form>
          <ul className="mt-6">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between gap-3 py-3 text-sm shadow-hairline">
                <span className="truncate font-medium">{member.display_name}</span>
                <span className="shrink-0 text-muted">{member.user_id ? "Account linked" : "Admin enters picks"}</span>
              </li>
            ))}
          </ul>
          {accounts.length > 0 && members.some((member) => !member.user_id) ? (
            <form action={linkAccountAction} className="mt-6 grid gap-3">
              <p className="text-sm font-medium">Connect a signed-up account</p>
              <select name="memberId" required aria-label="Family member" className="field">
                {members
                  .filter((item) => !item.user_id)
                  .map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.display_name}
                    </option>
                  ))}
              </select>
              <select name="userId" required aria-label="Account" className="field">
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} · {account.email}
                  </option>
                ))}
              </select>
              <button className="button justify-self-start">Link account</button>
            </form>
          ) : null}
        </section>
      </div>

      <section className="mt-16" aria-labelledby="scores-heading">
        <h2 id="scores-heading" className="text-sm font-medium tracking-[-0.02em]">
          Scores
        </h2>
        <p className="mt-2 text-sm text-secondary">Enter or correct a final score. Standings update from the winner.</p>
        {games.length ? (
          <div className="mt-4">
            {games.map((game) => (
              <article key={game.id} className="grid gap-4 py-5 shadow-hairline sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="text-sm text-secondary">
                    {game.sport}, {game.week_label}
                  </p>
                  <p className="mt-2 flex min-w-0 items-center gap-2 text-sm font-medium">
                    <TeamLogo sport={game.sport} team={game.away_team} size={28} />
                    <span className="truncate">{sideName(game.sport, game.away_team)}</span>
                    <span className="shrink-0 text-xs font-normal text-muted">at</span>
                    <TeamLogo sport={game.sport} team={game.home_team} size={28} />
                    <span className="truncate">{sideName(game.sport, game.home_team)}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted">{formatDate(game.starts_at)}</p>
                </div>
                <form action={saveScoreAction} className="flex items-end gap-2">
                  <input type="hidden" name="gameId" value={game.id} />
                  <label className="grid gap-1 text-xs text-secondary">
                    {sideName(game.sport, game.away_team)}
                    <input
                      aria-label={game.away_team + " score"}
                      type="number"
                      name="awayScore"
                      min="0"
                      max="999"
                      required
                      defaultValue={game.away_score ?? ""}
                      className="field w-16 px-2 text-center tabular-nums"
                    />
                  </label>
                  <span className="pb-3 text-sm text-muted">–</span>
                  <label className="grid gap-1 text-xs text-secondary">
                    {sideName(game.sport, game.home_team)}
                    <input
                      aria-label={game.home_team + " score"}
                      type="number"
                      name="homeScore"
                      min="0"
                      max="999"
                      required
                      defaultValue={game.home_score ?? ""}
                      className="field w-16 px-2 text-center tabular-nums"
                    />
                  </label>
                  <button className="button button-primary">Save</button>
                </form>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-secondary">Add a matchup above to start scoring.</p>
        )}
      </section>
    </main>
  )
}

function sideName(sport: string, team: string) {
  return findTeam(sport, team)?.name ?? team
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-sm text-secondary">{label}</dt>
      <dd className="mt-2 text-[32px] leading-10 font-semibold tracking-[-0.04em] tabular-nums">{value}</dd>
    </div>
  )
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
