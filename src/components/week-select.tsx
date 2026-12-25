"use client"

/**
 * A dropdown that changes what a page shows: the week on the picks page, the week
 * or season on the scoreboard. It is a GET form, so the choice lives in the URL.
 * It navigates on change, and without scripting the CSS-hidden fallback button
 * does the same job. `keep` carries the other choices (such as the sport) along.
 */
export function WeekSelect({
  action = "/",
  name = "week",
  label = "Week or day",
  value,
  options,
  keep = {},
}: {
  action?: string
  name?: string
  label?: string
  value: string
  options: { value: string; label: string }[]
  keep?: Record<string, string>
}) {
  return (
    <form action={action} method="get" className="flex min-w-0 items-center gap-2">
      {Object.entries(keep).map(([key, kept]) => (
        <input key={key} type="hidden" name={key} value={kept} />
      ))}
      <label htmlFor={`select-${name}`} className="sr-only">
        {label}
      </label>
      <select
        id={`select-${name}`}
        name={name}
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
