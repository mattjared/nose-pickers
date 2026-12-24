"use client"

import { useState } from "react"
import { addGameAction } from "@/app/admin/actions"
import { TeamLogo } from "@/components/team-mark"
import type { TeamOption } from "@/lib/family"

const SPORTS = ["NFL", "NBA", "MLB", "NHL", "WNBA", "Premier League", "NCAAF", "NCAAB", "Other"]

export function GameForm({ teams }: { teams: TeamOption[] }) {
  const [sport, setSport] = useState("NFL")
  const [localDate, setLocalDate] = useState("")
  const [awayTeamId, setAwayTeamId] = useState("")
  const [homeTeamId, setHomeTeamId] = useState("")
  const sportTeams = teams.filter((team) => team.sport === sport)
  const startsAt = localDate ? new Date(localDate).toISOString() : ""
  const sameTeam = Boolean(awayTeamId) && awayTeamId === homeTeamId

  function changeSport(next: string) { setSport(next); setAwayTeamId(""); setHomeTeamId("") }

  return (
    <form action={addGameAction} className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="grid gap-2 text-sm text-secondary">Sport
        <select name="sport" required value={sport} onChange={(event) => changeSport(event.target.value)} className="field">
          {SPORTS.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm text-secondary">Season or event
        <input name="seasonLabel" maxLength={80} required defaultValue={String(new Date().getFullYear())} placeholder="NFL 2026 or March Madness 2027" className="field" />
      </label>
      <label className="grid gap-2 text-sm text-secondary">Week or slate
        <input name="weekLabel" required maxLength={50} placeholder="Week 17" className="field" />
      </label>
      <TeamField label="Away team" name="awayTeamId" value={awayTeamId} teams={sportTeams} onChange={setAwayTeamId} />
      <TeamField label="Home team" name="homeTeamId" value={homeTeamId} teams={sportTeams} onChange={setHomeTeamId} />
      {!sportTeams.length ? <p className="text-sm text-secondary sm:col-span-2">No saved teams for {sport}. Add them once in the Team catalog below.</p> : null}
      {sameTeam ? <p className="text-sm text-danger sm:col-span-2">Choose two different teams.</p> : null}
      <label className="grid gap-2 text-sm text-secondary sm:col-span-2">Start time
        <input type="datetime-local" required value={localDate} onChange={(event) => setLocalDate(event.target.value)} className="field" />
        <input type="hidden" name="startsAt" value={startsAt} />
      </label>
      <button disabled={!startsAt || sameTeam || sportTeams.length === 0 || !awayTeamId || !homeTeamId} className="button button-primary sm:col-span-2 sm:justify-self-start">Add game</button>
    </form>
  )
}

function TeamField({ label, name, value, teams, onChange }: { label: string; name: string; value: string; teams: TeamOption[]; onChange: (value: string) => void }) {
  const selected = teams.find((team) => team.id === value)
  return (
    <label className="grid gap-2 text-sm text-secondary">{label}
      <span className="flex items-center gap-2">
        <span className="grid size-10 shrink-0 place-items-center">{selected ? <TeamLogo sport={selected.sport} team={selected.display_name} logoUrl={selected.logo_url} size={32} /> : null}</span>
        <select name={name} required value={value} onChange={(event) => onChange(event.target.value)} className="field">
          <option value="">Choose a team</option>
          {teams.map((team) => <option key={team.id} value={team.id}>{team.display_name}</option>)}
        </select>
      </span>
    </label>
  )
}
