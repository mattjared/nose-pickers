"use client"

import { useOptimistic, useState } from "react"
import { savePickAction } from "@/app/actions"
import { TeamLogo } from "@/components/team-mark"

export type GameSide = {
  id: string
  /** Full display name, used for logos and screen readers. */
  team: string
  city: string
  name: string
  logoUrl: string | null
  score: number | null
  /** Who picked this side. Only filled in once the game has started. */
  pickers: string[]
}

export type GameCardData = {
  id: string
  sport: string
  time: string
  /** True once the game has started and picks can no longer change. */
  locked: boolean
  away: GameSide
  home: GameSide
  myPick: string | null
  winnerId: string | null
}

const FOCUS = "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]"
const TILE = "relative flex min-h-40 min-w-0 flex-col items-center justify-center gap-3 rounded-lg px-2 py-5 text-center"

/**
 * One game. Before kickoff the two teams are big buttons: tap one to pick it, tap
 * the other to change. After kickoff the same card shows who won and who picked whom.
 */
export function GameCard({ game, memberId, preview = false }: { game: GameCardData; memberId: string; preview?: boolean }) {
  const [optimisticPick, setOptimisticPick] = useOptimistic(game.myPick)
  const [previewPick, setPreviewPick] = useState(game.myPick)
  const pick = preview ? previewPick : optimisticPick

  async function choose(formData: FormData) {
    const teamId = String(formData.get("pickedTeamId") ?? "")
    if (preview) {
      setPreviewPick(teamId)
      return
    }
    setOptimisticPick(teamId)
    await savePickAction(formData)
  }

  if (game.locked) return <FinishedGame game={game} />

  return (
    <article className="rounded-xl bg-white p-3 shadow-control sm:p-4" aria-label={`${game.away.team} at ${game.home.team}, ${game.time}`}>
      <p className="px-1 text-sm text-secondary">{game.time}</p>
      <form action={choose} className="relative mt-3 grid grid-cols-2 gap-2 sm:gap-3">
        <input type="hidden" name="gameId" value={game.id} />
        <input type="hidden" name="memberId" value={memberId} />
        <TeamButton sport={game.sport} side={game.away} pick={pick} />
        <AtMark />
        <TeamButton sport={game.sport} side={game.home} pick={pick} />
      </form>
    </article>
  )
}

function TeamButton({ sport, side, pick }: { sport: string; side: GameSide; pick: string | null }) {
  const selected = pick === side.id
  const passedOver = pick !== null && !selected
  const state = selected
    ? "bg-white shadow-selected"
    : `bg-white shadow-control hover:bg-canvas active:bg-line ${passedOver ? "opacity-60 hover:opacity-100 focus-visible:opacity-100" : ""}`

  return (
    <button
      type="submit"
      name="pickedTeamId"
      value={side.id}
      aria-pressed={selected}
      aria-label={selected ? `${side.team}, your pick` : `Pick ${side.team}`}
      className={`${TILE} cursor-pointer transition-[background-color,box-shadow,opacity] duration-150 ${state} ${FOCUS}`}
    >
      {selected ? (
        <span aria-hidden="true" className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-ink text-white">
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        </span>
      ) : null}
      <TeamLogo sport={sport} team={side.team} logoUrl={side.logoUrl} size={64} />
      <TeamName side={side} />
      <span className={selected ? "text-sm font-medium text-ink" : "text-sm text-muted"}>{selected ? "Your pick" : passedOver ? "Tap to switch" : "Tap to pick"}</span>
    </button>
  )
}

function FinishedGame({ game }: { game: GameCardData }) {
  const final = game.winnerId !== null
  const outcome = !final
    ? { text: "Waiting for the result", tone: "text-secondary" }
    : !game.myPick
      ? { text: "You didn’t pick", tone: "text-muted" }
      : game.myPick === game.winnerId
        ? { text: "You got it · +1 point", tone: "font-medium text-positive" }
        : { text: "Missed this one", tone: "text-secondary" }

  return (
    <article className="rounded-xl bg-white p-3 shadow-control sm:p-4" aria-label={`${game.away.team} at ${game.home.team}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-sm">
        <p className="text-secondary">{game.time}</p>
        <p className={outcome.tone}>{outcome.text}</p>
      </div>
      <div className="relative mt-3 grid grid-cols-2 gap-2 sm:gap-3">
        <TeamResult sport={game.sport} side={game.away} winnerId={game.winnerId} />
        <AtMark />
        <TeamResult sport={game.sport} side={game.home} winnerId={game.winnerId} />
      </div>
    </article>
  )
}

function TeamResult({ sport, side, winnerId }: { sport: string; side: GameSide; winnerId: string | null }) {
  const won = winnerId === side.id
  const lost = winnerId !== null && !won

  return (
    <div className={`${TILE} bg-canvas`}>
      <span className={`flex flex-col items-center gap-3 ${lost ? "opacity-50" : ""}`}>
        <TeamLogo sport={sport} team={side.team} logoUrl={side.logoUrl} size={64} />
        <TeamName side={side} />
      </span>
      {winnerId !== null ? (
        <span className={won ? "text-sm font-medium text-positive" : "text-sm text-muted"}>
          {won ? "Winner" : "Lost"}
          {side.score !== null ? <span className="tabular-nums"> · {side.score}</span> : null}
        </span>
      ) : null}
      <span className="max-w-full text-xs leading-5 text-pretty text-secondary">
        {side.pickers.length ? (
          <>
            <span className="text-muted">Picked by </span>
            {side.pickers.join(", ")}
          </>
        ) : (
          <span className="text-muted">Nobody picked</span>
        )}
      </span>
    </div>
  )
}

function TeamName({ side }: { side: GameSide }) {
  return (
    <span className="block max-w-full min-w-0">
      {side.city ? <span className="block truncate text-sm text-secondary">{side.city}</span> : null}
      <span className="block truncate text-lg leading-6 font-medium tracking-[-0.02em]">{side.name}</span>
    </span>
  )
}

function AtMark() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 z-[1] grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[11px] text-muted shadow-control">
      at
    </span>
  )
}
