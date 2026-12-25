import Link from "next/link"

const FOCUS = "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0072f5]"

/** The sport picker: one tab per sport that has games. `path` is the page it lives on. */
export function SportTabs({ sports, current, path }: { sports: string[]; current: string; path: string }) {
  return (
    <nav aria-label="Sport" className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-line p-1">
      {sports.map((sport) => (
        <Link
          key={sport}
          href={`${path}?${new URLSearchParams({ sport })}`}
          aria-current={sport === current ? "page" : undefined}
          className={`flex h-8 shrink-0 items-center rounded-md px-3 text-sm transition-colors ${FOCUS} ${sport === current ? "bg-white font-medium text-ink shadow-control" : "text-secondary hover:text-ink"}`}
        >
          {sport}
        </Link>
      ))}
    </nav>
  )
}
