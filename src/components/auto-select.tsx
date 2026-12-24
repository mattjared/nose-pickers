"use client"

import { useEffect, useRef, useState } from "react"
import { useFormStatus } from "react-dom"
import { TeamLogo } from "@/components/team-mark"

export type SelectOption = { value: string; label: string }
export type TeamSelectOption = SelectOption & { team?: string; logoUrl?: string | null }

/**
 * A select that saves the moment it changes. The fallback button submits the same
 * form without JavaScript; CSS hides it wherever scripting is available, so there
 * is no hydration flash. The select is never disabled mid-save, which would trap a
 * keyboard user part-way through the option list.
 */
export function AutoSubmitSelect({
  name,
  value,
  options,
  ariaLabel,
  className = "",
  saveLabel = "Save",
  onChangeValue,
}: {
  name: string
  value: string
  options: SelectOption[]
  ariaLabel: string
  className?: string
  saveLabel?: string
  onChangeValue?: (value: string) => void
}) {
  const lastSaved = useRef(value)
  const { pending } = useFormStatus()

  useEffect(() => {
    lastSaved.current = value
  }, [value])

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <select
        name={name}
        defaultValue={value}
        key={value}
        aria-label={ariaLabel}
        aria-busy={pending}
        onChange={(event) => {
          if (event.currentTarget.value === lastSaved.current) return
          lastSaved.current = event.currentTarget.value
          onChangeValue?.(event.currentTarget.value)
          event.currentTarget.form?.requestSubmit()
        }}
        className={`field h-9 w-full min-w-0 pr-8 ${className}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button className="button script-fallback h-9 shrink-0">{saveLabel}</button>
    </span>
  )
}

/**
 * AutoSubmitSelect plus the selected team's logo beside the dropdown. The logo
 * follows the local choice immediately, before the server confirms the save.
 */
export function TeamPickSelect({
  name,
  sport,
  value,
  options,
  ariaLabel,
  saveLabel = "Save",
}: {
  name: string
  sport: string
  value: string
  options: TeamSelectOption[]
  ariaLabel: string
  saveLabel?: string
}) {
  const [current, setCurrent] = useState(value)
  const { pending } = useFormStatus()

  useEffect(() => {
    if (!pending) setCurrent(value)
  }, [pending, value])

  const choice = options.find((option) => option.value === current)

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span className="grid size-6 shrink-0 place-items-center" aria-hidden="true">
        {choice?.value ? (
          <TeamLogo sport={sport} team={choice.team ?? choice.label} logoUrl={choice.logoUrl} size={24} />
        ) : (
          <span className="size-1.5 rounded-full bg-line" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <AutoSubmitSelect
          name={name}
          value={value}
          options={options}
          ariaLabel={ariaLabel}
          saveLabel={saveLabel}
          onChangeValue={setCurrent}
        />
      </span>
    </span>
  )
}

/** Short-lived confirmation next to an auto-saving control. */
export function SaveStatus({ savedLabel }: { savedLabel?: string }) {
  const { pending } = useFormStatus()
  const [justSaved, setJustSaved] = useState(false)
  const wasPending = useRef(false)

  useEffect(() => {
    if (pending) {
      wasPending.current = true
      return
    }
    if (!wasPending.current) return
    wasPending.current = false
    setJustSaved(true)
    const timer = setTimeout(() => setJustSaved(false), 2000)
    return () => clearTimeout(timer)
  }, [pending])

  if (pending) {
    return (
      <span role="status" className="text-xs text-muted">
        Saving…
      </span>
    )
  }
  if (!justSaved) return <span aria-hidden="true" className="text-xs text-transparent select-none">Saved</span>
  return (
    <span role="status" className="text-xs text-positive">
      {savedLabel ?? "Saved"}
    </span>
  )
}
