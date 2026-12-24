"use client"

import { useState } from "react"
import { findTeam } from "@/lib/teams"

/** Keyless logo sources by sport. ESPN's public CDN needs no API key, unlike Logo.dev. */
const ESPN_LEAGUES: Record<string, string> = {
  NFL: "nfl",
  NBA: "nba",
  MLB: "mlb",
  NHL: "nhl",
  WNBA: "wnba",
}

function espnLogoUrl(sport: string, abbr: string) {
  const league = ESPN_LEAGUES[sport]
  if (!league || !abbr) return ""
  return `https://a.espncdn.com/i/teamlogos/${league}/500/${abbr.toLowerCase()}.png`
}

export function TeamLogo({ sport, team, logoUrl, size = 48 }: { sport: string; team: string; logoUrl?: string | null; size?: number }) {
  const match = findTeam(sport, team)
  const [failedSource, setFailedSource] = useState<string | null>(null)
  const dimension = { width: size, height: size }
  const primary = logoUrl ? resolveLogoUrl(logoUrl) : match?.logoUrl ? resolveLogoUrl(match.logoUrl) : ""
  const fallbackSource = match ? espnLogoUrl(sport, match.abbr) : ""
  const source = failedSource === primary && primary ? fallbackSource : primary || fallbackSource
  const tileClass = size >= 28 ? "rounded-lg bg-canvas p-1 ring-1 ring-line" : ""
  const fallback = match?.abbr.toUpperCase() ?? team.slice(0, 1).toUpperCase()

  if (!source || failedSource === source) {
    return (
      <span
        aria-hidden="true"
        style={dimension}
        className={`grid shrink-0 place-items-center rounded-lg bg-canvas text-[10px] font-semibold tracking-wide text-secondary ring-1 ring-line ${size < 28 ? "text-[8px]" : ""}`}
      >
        {fallback}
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
      onError={() => setFailedSource(source)}
      className={`shrink-0 object-contain ${tileClass}`}
      style={dimension}
    />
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
