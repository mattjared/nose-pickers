"use client"

import { useState } from "react"
import { findTeam } from "@/lib/teams"

export function TeamLogo({ sport, team, logoUrl, size = 48 }: { sport: string; team: string; logoUrl?: string | null; size?: number }) {
  const match = findTeam(sport, team)
  const [failed, setFailed] = useState(false)
  const dimension = { width: size, height: size }
  const source = logoUrl ? resolveLogoUrl(logoUrl) : match?.logoUrl ?? undefined

  if (!source || failed) {
    return (
      <span
        aria-hidden="true"
        style={dimension}
        className="grid shrink-0 place-items-center rounded-md bg-line text-sm font-medium text-secondary"
      >
        {team.slice(0, 1).toUpperCase()}
      </span>
    )
  }

  return (
    <img
      src={source}
      alt=""
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="shrink-0 object-contain"
      style={dimension}
    />
  )
}

export function TeamPickButton({
  sport,
  team,
  teamId,
  logoUrl,
  selected,
  locked,
  preview = false,
  layout = "row",
  side,
}: {
  sport: string
  team: string
  teamId: string
  logoUrl?: string | null
  selected: boolean
  locked: boolean
  preview?: boolean
  layout?: "row" | "hero"
  side?: "Away" | "Home"
}) {
  const match = findTeam(sport, team)
  const city = match?.city
  const name = match?.name ?? team
  const label = match?.label ?? team
  const className = [
    "flex w-full bg-white text-left text-ink transition-colors disabled:cursor-not-allowed",
    selected ? "shadow-selected" : "shadow-control hover:bg-canvas disabled:hover:bg-white",
    locked && !selected ? "opacity-60" : "",
    layout === "hero"
      ? "min-h-48 flex-col justify-between gap-6 rounded-xl p-4 sm:min-h-56 sm:gap-8 sm:p-8"
      : "min-h-16 flex-row items-center gap-3 rounded-md px-3 py-2",
  ].join(" ")

  const body =
    layout === "hero" ? (
      <>
        <TeamLogo sport={sport} team={team} logoUrl={logoUrl} size={56} />
        <span className="block w-full min-w-0">
          {side ? <span className="block text-xs text-muted">{side}</span> : null}
          {city ? <span className="mt-1 block truncate text-sm text-secondary">{city}</span> : null}
          <span className="mt-1 block truncate text-xl font-medium tracking-[-0.03em] sm:text-2xl">{name}</span>
        </span>
        <span className={selected ? "text-sm text-ink" : "text-sm text-muted"}>
          {locked ? (selected ? "Your pick" : "Locked") : selected ? "Your pick" : `Pick ${name}`}
        </span>
      </>
    ) : (
      <>
        <TeamLogo sport={sport} team={team} logoUrl={logoUrl} size={36} />
        <span className="min-w-0">
          {city ? <span className="block truncate text-xs leading-4 text-secondary">{city}</span> : null}
          <span className="block truncate text-sm font-medium">{name}</span>
        </span>
      </>
    )

  const ariaLabel = locked ? `${label}, locked` : selected ? `${label}, your pick` : `Pick ${label}`

  if (preview) {
    return (
      <div className={className} aria-label={ariaLabel}>
        {body}
      </div>
    )
  }

  return (
    <button type="submit" name="pickedTeamId" value={teamId} disabled={locked} aria-pressed={selected} aria-label={ariaLabel} className={className}>
      {body}
    </button>
  )
}

export function TeamInline({ sport, team, logoUrl }: { sport: string; team: string; logoUrl?: string | null }) {
  const match = findTeam(sport, team)
  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <TeamLogo sport={sport} team={team} logoUrl={logoUrl} size={18} />
      <span className="font-medium text-ink">{match?.label ?? team}</span>
    </span>
  )
}

function resolveLogoUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.hostname === "img.logo.dev" && !url.searchParams.has("token")) {
      const token = process.env.NEXT_PUBLIC_LOGODEV_PUBLISHABLE_KEY
      if (!token) return ""
      url.searchParams.set("token", token)
    }
    return url.toString()
  } catch {
    return ""
  }
}
