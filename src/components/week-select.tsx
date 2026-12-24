"use client"

/**
 * The week / day picker on the picks route. A GET form sends the chosen week (and
 * the current sport) to the server; it navigates on change, and without scripting
 * the CSS-hidden fallback button does the same job.
 */
export function WeekSelect({
  sport,
  value,
  options,
}: {
  sport: string
  value: string
  options: { value: string; label: string }[]
}) {
  return (
    <form action="/" method="get" className="flex min-w-0 items-center gap-2">
      <input type="hidden" name="sport" value={sport} />
      <label htmlFor="week" className="sr-only">
        Week or day
      </label>
      <select
        id="week"
        name="week"
        key={value}
        defaultValue={value}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="field h-10 w-auto max-w-56 min-w-36 pr-8 text-base font-medium"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button className="button script-fallback">Show</button>
    </form>
  )
}
