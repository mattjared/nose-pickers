"use client"

import { useState } from "react"
import { addGameAction } from "@/app/admin/actions"
import { TeamLogo } from "@/components/team-mark"
import { teamsForSport } from "@/lib/teams"

const SPORTS = ["NFL", "NBA", "MLB", "NHL", "WNBA", "NCAAF", "NCAAB", "Other"]

export function GameForm() {
  const [sport, setSport] = useState("NFL")
  const [localDate, setLocalDate] = useState("")
  const [awayTeam, setAwayTeam] = useState("")
  const [homeTeam, setHomeTeam] = useState("")
  const teams = teamsForSport(sport)
  const catalog = teams.length > 0
  const startsAt = localDate ? new Date(localDate).toISOString() : ""
  const sameTeam = Boolean(awayTeam) && awayTeam === homeTeam

  function changeSport(next: string) {
    setSport(next)
    setAwayTeam("")
    setHomeTeam("")
  }

  return (
    <form action={addGameAction} className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="grid gap-2 text-sm text-secondary">
        Sport
        <select name="sport" required value={sport} onChange={(event) => changeSport(event.target.value)} className="field">
          {SPORTS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-secondary">
        Week or slate
        <input name="weekLabel" required maxLength={50} placeholder="Week 17" className="field" />
      </label>
      {catalog ? (
        <>
          <TeamField label="Away team" name="awayTeam" sport={sport} value={awayTeam} teams={teams} onChange={setAwayTeam} />
          <TeamField label="Home team" name="homeTeam" sport={sport} value={homeTeam} teams={teams} onChange={setHomeTeam} />
        </>
      ) : (
        <>
          <label className="grid gap-2 text-sm text-secondary">
            Away team
            <input name="awayTeam" required maxLength={80} placeholder="Away team" className="field" />
          </label>
          <label className="grid gap-2 text-sm text-secondary">
            Home team
            <input name="homeTeam" required maxLength={80} placeholder="Home team" className="field" />
          </label>
        </>
      )}
      <label className="grid gap-2 text-sm text-secondary sm:col-span-2">
        Start time
        <input type="datetime-local" required value={localDate} onChange={(event) => setLocalDate(event.target.value)} className="field" />
        <input type="hidden" name="startsAt" value={startsAt} />
      </label>
      {sameTeam ? <p className="text-sm text-danger sm:col-span-2">Pick two different teams.</p> : null}
      <button
        disabled={!startsAt || sameTeam || (catalog && (!awayTeam || !homeTeam))}
        className="button button-primary sm:col-span-2 sm:justify-self-start"
      >
        Add game
      </button>
    </form>
  )
}

function TeamField({
  label,
  name,
  sport,
  value,
  teams,
  onChange,
}: {
  label: string
  name: string
  sport: string
  value: string
  teams: { abbr: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <label className="grid gap-2 text-sm text-secondary">
      {label}
      <span className="flex items-center gap-2">
        <span className="grid size-10 shrink-0 place-items-center">
          {value ? <TeamLogo sport={sport} team={value} size={32} /> : null}
        </span>
        <select name={name} required value={value} onChange={(event) => onChange(event.target.value)} className="field">
          <option value="">Choose a team</option>
          {teams.map((team) => (
            <option key={team.abbr} value={team.label}>
              {team.label}
            </option>
          ))}
        </select>
      </span>
    </label>
  )
}
