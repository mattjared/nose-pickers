import Link from "next/link"
import { GameCard, type GameCardData, type GameSide } from "@/components/game-card"
import { findTeam } from "@/lib/teams"

const FOCUS = "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]"

const steps = [
  { title: "Get the family code", detail: "Whoever invited you has it. It’s the only thing you need to join." },
  { title: "Tap who you think will win", detail: "One tap per game. Change your mind any time before the game starts." },
  { title: "See who called it", detail: "Every right pick is a point. The scoreboard keeps track all season." },
]

/**
 * What a signed-out visitor sees at the home page: what the app is, a sample
 * game they can actually tap, and how to get in.
 */
export function Landing() {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 pt-12 pb-24 sm:px-6 sm:pt-20">
      <h1 className="text-[44px] leading-[1.02] font-semibold tracking-[-0.05em] text-balance sm:text-[72px]">Pick your winners.</h1>
      <p className="mt-5 max-w-xl text-lg leading-7 text-pretty text-secondary sm:text-xl sm:leading-8">
        Nose Pickers is a pick’em for your family. Each week, tap the team you think will win every game, then see who knows best.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/login?join=1" className={`button button-primary h-11 px-5 text-base ${FOCUS}`}>
          Join with a family code
        </Link>
        <Link href="/login" className={`button h-11 px-5 text-base ${FOCUS}`}>
          Sign in
        </Link>
      </div>

      <section className="mt-16" aria-labelledby="try-it">
        <h2 id="try-it" className="px-1 text-sm font-medium text-secondary">
          Try it. Tap a team.
        </h2>
        <div className="mt-3">
          <GameCard game={sampleGame} memberId="visitor" preview />
        </div>
        <p className="mt-3 px-1 text-sm text-muted">This one is only a sample. Nothing is saved.</p>
      </section>

      <section className="mt-16" aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="text-2xl leading-8 font-semibold tracking-[-0.035em]">
          How it works
        </h2>
        <ol className="mt-5 overflow-hidden rounded-xl bg-white shadow-control">
          {steps.map((step, index) => (
            <li key={step.title} className="flex items-start gap-4 px-4 py-4 shadow-hairline last:shadow-none sm:px-5">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-medium text-white tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-lg leading-7 font-medium tracking-[-0.02em]">{step.title}</span>
                <span className="mt-0.5 block text-base leading-6 text-secondary">{step.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}

function side(id: string, team: string): GameSide {
  const known = findTeam("NFL", team)
  return { id, team, city: known?.city ?? "", name: known?.name ?? team, logoUrl: null, score: null, pickers: [] }
}

const sampleGame: GameCardData = {
  id: "sample",
  sport: "NFL",
  time: "Sunday, 12:00 PM",
  locked: false,
  away: side("sample-away", "Green Bay Packers"),
  home: side("sample-home", "Chicago Bears"),
  myPick: null,
  winnerId: null,
}
